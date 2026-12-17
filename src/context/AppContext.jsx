import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import {
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  isEmbeddedIframe,
  isPopupFallbackError,
  isTeacherUser,
  OperationType,
  signInWithGooglePopup,
  signOutUser
} from '../lib/firebase';

const AppContext = createContext(null);

const EMPTY_CLASSROOM_CONFIG = {
  pinnedLessonId: '',
  pinnedNote: '',
  lessonSlides: {},
  lessonPadlets: {},
  showcaseImages: {},
  showcaseDecks: {},
  updatedAt: ''
};

function detectInitialRole() {
  const params = new URLSearchParams(window.location.search);
  if (params.has('student') || params.get('mode') === 'student') return 'student';
  if (params.has('parent') || params.get('mode') === 'parent') return 'parent';
  if (params.has('about') || params.get('mode') === 'about') return 'about';
  return 'teacher';
}

function detectInitialLessonParam() {
  const params = new URLSearchParams(window.location.search);
  const l = params.get('lesson') || '';
  return /^[0-9]-[0-9]{2}$/.test(l) ? l : '';
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authFallback, setAuthFallback] = useState(false);
  const [role, setRoleState] = useState(detectInitialRole);
  const [urlLessonId] = useState(detectInitialLessonParam);
  const [boardDark, setBoardDark] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  const [myReflections, setMyReflections] = useState([]);
  const [allReflections, setAllReflections] = useState([]);
  const [myCounselings, setMyCounselings] = useState([]);
  const [allCounselings, setAllCounselings] = useState([]);
  const [myWorkbenches, setMyWorkbenches] = useState([]);
  const [allWorkbenches, setAllWorkbenches] = useState([]);
  const [mySurveys, setMySurveys] = useState([]);
  const [allSurveys, setAllSurveys] = useState([]);
  const [classProgressMap, setClassProgressMap] = useState({});
  const [classroomConfig, setClassroomConfig] = useState(EMPTY_CLASSROOM_CONFIG);

  const isTeacher = useMemo(() => isTeacherUser(user), [user]);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3400);
  };

  const setRole = (nextRole) => {
    setRoleState(nextRole);
    const url = new URL(window.location.href);
    url.searchParams.delete('student');
    url.searchParams.delete('parent');
    url.searchParams.delete('about');
    url.searchParams.delete('mode');
    if (nextRole === 'student') url.searchParams.set('student', '');
    else if (nextRole === 'parent') url.searchParams.set('parent', '');
    else if (nextRole === 'about') url.searchParams.set('about', '');
    window.history.replaceState({}, '', url.pathname + (url.search ? url.search.replace(/=$/, '') : ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    document.body.classList.toggle('board-dark', boardDark);
  }, [boardDark]);

  // Attach Firestore listeners strictly inside onAuthStateChanged when user is authenticated
  useEffect(() => {
    let unsubs = [];
    const clearListeners = () => {
      unsubs.forEach((fn) => {
        try {
          fn();
        } catch {}
      });
      unsubs = [];
    };

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      clearListeners();
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setMyReflections([]);
        setAllReflections([]);
        setMyCounselings([]);
        setAllCounselings([]);
        setMyWorkbenches([]);
        setAllWorkbenches([]);
        setMySurveys([]);
        setAllSurveys([]);
        setClassProgressMap({});
        setClassroomConfig(EMPTY_CLASSROOM_CONFIG);
        return;
      }

      setAuthFallback(false);
      const uid = currentUser.uid;
      const teacher = isTeacherUser(currentUser);

      // Shared classroomConfig/main (authenticated read, teacher-only write)
      unsubs.push(
        onSnapshot(
          doc(db, 'classroomConfig', 'main'),
          (snap) => {
            if (snap.exists()) {
              setClassroomConfig({ ...EMPTY_CLASSROOM_CONFIG, ...snap.data() });
            } else {
              setClassroomConfig(EMPTY_CLASSROOM_CONFIG);
            }
          },
          (err) => handleFirestoreError(err, OperationType.GET, 'classroomConfig/main')
        )
      );

      // Owner-scoped listeners (matches firestore.rules ownerId == request.auth.uid)
      unsubs.push(
        onSnapshot(
          query(collection(db, 'reflections'), where('ownerId', '==', uid)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
            setMyReflections(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'reflections')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'counselingRequests'), where('ownerId', '==', uid)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
            setMyCounselings(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'counselingRequests')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'workbenches'), where('ownerId', '==', uid)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
            setMyWorkbenches(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'workbenches')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'competencySurveys'), where('ownerId', '==', uid)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
            setMySurveys(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'competencySurveys')
        )
      );

      if (teacher) {
        unsubs.push(
          onSnapshot(
            collection(db, 'reflections'),
            (snap) => {
              const list = snap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
              setAllReflections(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'reflections')
          )
        );
        unsubs.push(
          onSnapshot(
            collection(db, 'counselingRequests'),
            (snap) => {
              const list = snap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
              setAllCounselings(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'counselingRequests')
          )
        );
        unsubs.push(
          onSnapshot(
            collection(db, 'workbenches'),
            (snap) => {
              const list = snap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
              setAllWorkbenches(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'workbenches')
          )
        );
        unsubs.push(
          onSnapshot(
            collection(db, 'competencySurveys'),
            (snap) => {
              const list = snap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
              setAllSurveys(list);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'competencySurveys')
          )
        );
        unsubs.push(
          onSnapshot(
            collection(db, 'classProgress'),
            (snap) => {
              const next = {};
              snap.docs.forEach((d) => {
                next[d.id] = { id: d.id, ...d.data() };
              });
              setClassProgressMap(next);
            },
            (err) => handleFirestoreError(err, OperationType.LIST, 'classProgress')
          )
        );
      }
    });

    return () => {
      clearListeners();
      unsubAuth();
    };
  }, []);

  const signIn = async () => {
    try {
      const res = await signInWithGooglePopup();
      if (res.redirected) return null;
      showToast(`${res.user.displayName || res.user.email}님으로 로그인했습니다.`);
      return res.user;
    } catch (err) {
      if (isEmbeddedIframe() || isPopupFallbackError(err)) {
        setAuthFallback(true);
        showToast('팝업이 차단되었습니다. 상단의 "Open in Browser to Sign In" 버튼을 눌러 주세요.');
      } else {
        showToast('로그인 중 오류가 발생했습니다. 다시 시도해 주세요.');
      }
      return null;
    }
  };

  const requireAuth = async () => {
    if (auth.currentUser) return auth.currentUser;
    return await signIn();
  };

  const signOut = async () => {
    await signOutUser();
    showToast('안전하게 로그아웃했습니다.');
  };

  // --- Classroom Config Writes (Teacher Only) ---
  const updateClassroomConfig = async (patch, successMessage) => {
    const activeUser = await requireAuth();
    if (!activeUser || !isTeacherUser(activeUser)) {
      showToast('교사 계정(khukdr@gmail.com)으로 로그인해야 설정을 저장할 수 있습니다.');
      return false;
    }
    const next = {
      ownerId: activeUser.uid,
      pinnedLessonId: String(patch.pinnedLessonId ?? classroomConfig.pinnedLessonId ?? '').slice(0, 16),
      pinnedNote: String(patch.pinnedNote ?? classroomConfig.pinnedNote ?? '').slice(0, 200),
      lessonSlides: patch.lessonSlides ?? classroomConfig.lessonSlides ?? {},
      lessonPadlets: patch.lessonPadlets ?? classroomConfig.lessonPadlets ?? {},
      showcaseImages: patch.showcaseImages ?? classroomConfig.showcaseImages ?? {},
      showcaseDecks: patch.showcaseDecks ?? classroomConfig.showcaseDecks ?? {},
      updatedAt: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, 'classroomConfig', 'main'), next);
      if (successMessage) showToast(successMessage);
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'classroomConfig/main');
    }
  };

  const pinTodayLesson = async (lessonId, lessonCode = '', note = '') => {
    const isUnpin = classroomConfig.pinnedLessonId === lessonId && !note;
    return updateClassroomConfig(
      {
        pinnedLessonId: isUnpin ? '' : lessonId,
        pinnedNote: isUnpin ? '' : note
      },
      isUnpin
        ? '오늘의 차시 고정을 해제했습니다.'
        : `${lessonCode || lessonId}를 오늘의 수업으로 고정했습니다! 수업 QR에도 자동 반영됩니다.`
    );
  };

  const saveLessonLinkOverride = async (lessonId, slideUrl, padletUrl) => {
    const nextSlides = { ...(classroomConfig.lessonSlides || {}) };
    const nextPadlets = { ...(classroomConfig.lessonPadlets || {}) };
    const cleanSlide = String(slideUrl || '').trim().slice(0, 2048);
    const cleanPadlet = String(padletUrl || '').trim().slice(0, 2048);
    if (cleanSlide) nextSlides[lessonId] = cleanSlide;
    else delete nextSlides[lessonId];
    if (cleanPadlet) nextPadlets[lessonId] = cleanPadlet;
    else delete nextPadlets[lessonId];

    return updateClassroomConfig(
      { lessonSlides: nextSlides, lessonPadlets: nextPadlets },
      `${lessonId} 차시 링크를 저장했습니다.`
    );
  };

  const saveShowcaseOverride = async (showcaseId, imageUrl, deckUrl) => {
    const nextImages = { ...(classroomConfig.showcaseImages || {}) };
    const nextDecks = { ...(classroomConfig.showcaseDecks || {}) };
    const cleanImg = String(imageUrl || '').trim().slice(0, 2048);
    const cleanDeck = String(deckUrl || '').trim().slice(0, 2048);
    if (cleanImg) nextImages[showcaseId] = cleanImg;
    else delete nextImages[showcaseId];
    if (cleanDeck) nextDecks[showcaseId] = cleanDeck;
    else delete nextDecks[showcaseId];

    return updateClassroomConfig(
      { showcaseImages: nextImages, showcaseDecks: nextDecks },
      '쇼케이스 사진·자료 링크를 업데이트했습니다.'
    );
  };

  // --- Student / Parent / Teacher Domain Writes ---
  const saveReflection = async (payload) => {
    const activeUser = await requireAuth();
    if (!activeUser) return false;
    const docData = {
      ownerId: activeUser.uid,
      studentId: String(payload.studentId || '').slice(0, 10),
      grade: String(payload.grade || '').slice(0, 4),
      classNum: String(payload.classNum || '').slice(0, 4),
      number: String(payload.number || '').slice(0, 4),
      studentName: String(payload.studentName || '').trim().slice(0, 40),
      lessonId: String(payload.lessonId || '1-01').slice(0, 16),
      lessonCode: String(payload.lessonCode || '1-01차시').slice(0, 32),
      weather: String(payload.weather || '').slice(0, 40),
      checks: Array.isArray(payload.checks) ? payload.checks.slice(0, 5) : [],
      selfLevel: Number(payload.selfLevel) || 2,
      learned: String(payload.learned || '').trim().slice(0, 1500),
      felt: String(payload.felt || '').trim().slice(0, 1500),
      applyPlan: String(payload.applyPlan || '').trim().slice(0, 1500),
      createdAt: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, 'reflections'), docData);
      showToast('성찰 기록이 안전하게 저장되었습니다! 성장 포트폴리오를 확인해 보세요.');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reflections');
    }
  };

  const deleteReflection = async (id) => {
    const activeUser = await requireAuth();
    if (!activeUser) return;
    try {
      await deleteDoc(doc(db, 'reflections', id));
      showToast('성찰 기록을 삭제했습니다.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reflections/${id}`);
    }
  };

  const saveCounseling = async (payload) => {
    const activeUser = await requireAuth();
    if (!activeUser) return false;
    const docData = {
      ownerId: activeUser.uid,
      applicantType: payload.applicantType === '학부모' ? '학부모' : '학생',
      studentId: String(payload.studentId || '').slice(0, 10),
      grade: String(payload.grade || '').slice(0, 4),
      classNum: String(payload.classNum || '').slice(0, 4),
      studentName: String(payload.studentName || '').trim().slice(0, 40),
      parentName: String(payload.parentName || '').trim().slice(0, 40),
      category: String(payload.category || '').slice(0, 60),
      urgency: String(payload.urgency || '일반 진로탐색').slice(0, 30),
      careerClarity: Math.min(5, Math.max(1, Number(payload.careerClarity) || 3)),
      stressLevel: Math.min(5, Math.max(1, Number(payload.stressLevel) || 3)),
      preferredDate: String(payload.preferredDate || '').slice(0, 20),
      preferredSlot: String(payload.preferredSlot || '').slice(0, 40),
      summary: String(payload.summary || '').trim().slice(0, 2000),
      status: '접수대기',
      teacherMemo: '',
      createdAt: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, 'counselingRequests'), docData);
      showToast('상담 신청이 접수되었습니다. 진행 현황에서 상태를 확인하실 수 있습니다.');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'counselingRequests');
    }
  };

  const updateCounselingTeacher = async (id, status, teacherMemo) => {
    const activeUser = await requireAuth();
    if (!activeUser || !isTeacherUser(activeUser)) {
      showToast('교사 계정으로 로그인해야 상담 상태를 변경할 수 있습니다.');
      return false;
    }
    try {
      await updateDoc(doc(db, 'counselingRequests', id), {
        status: String(status).slice(0, 20),
        teacherMemo: String(teacherMemo || '').slice(0, 1000)
      });
      showToast('상담 상태와 안내 메모를 저장했습니다.');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `counselingRequests/${id}`);
    }
  };

  const saveWorkbench = async (payload) => {
    const activeUser = await requireAuth();
    if (!activeUser) return false;
    const docData = {
      ownerId: activeUser.uid,
      type: payload.type === 'why_tree' ? 'why_tree' : 'lean_canvas',
      teamName: String(payload.teamName || '우리 팀').trim().slice(0, 80),
      title: String(payload.title || '소셜벤처 캔버스').trim().slice(0, 120),
      hmw: String(payload.hmw || '').trim().slice(0, 600),
      whySteps: Array.isArray(payload.whySteps)
        ? payload.whySteps.slice(0, 5).map((s) => String(s || '').slice(0, 300))
        : [],
      blocks: Array.isArray(payload.blocks)
        ? payload.blocks.slice(0, 9).map((s) => String(s || '').slice(0, 500))
        : [],
      updatedAt: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, 'workbenches'), docData);
      showToast('워크벤치 산출물이 저장되었습니다.');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'workbenches');
    }
  };

  const deleteWorkbench = async (id) => {
    const activeUser = await requireAuth();
    if (!activeUser) return;
    try {
      await deleteDoc(doc(db, 'workbenches', id));
      showToast('저장된 캔버스를 삭제했습니다.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `workbenches/${id}`);
    }
  };

  const saveSurvey = async (payload) => {
    const activeUser = await requireAuth();
    if (!activeUser) return false;
    const docData = {
      ownerId: activeUser.uid,
      studentId: String(payload.studentId || '').slice(0, 10),
      studentName: String(payload.studentName || '').trim().slice(0, 40),
      scores: Array.isArray(payload.scores) ? payload.scores.slice(0, 12).map((n) => Number(n) || 3) : [],
      areaAverages: payload.areaAverages || {},
      createdAt: new Date().toISOString()
    };
    try {
      await addDoc(collection(db, 'competencySurveys'), docData);
      showToast('역량 진단 결과가 저장되었습니다.');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'competencySurveys');
    }
  };

  const toggleLessonDone = async (classKey, lessonId) => {
    const activeUser = await requireAuth();
    if (!activeUser) return;
    if (!isTeacherUser(activeUser)) {
      showToast('진도 체크 저장은 교사 계정(khukdr@gmail.com) 로그인 후 가능합니다.');
      return;
    }
    const safeKey = String(classKey || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'default';
    const current = classProgressMap[safeKey] || { completedIds: [], memoMap: {} };
    const exists = current.completedIds.includes(lessonId);
    const nextIds = exists
      ? current.completedIds.filter((id) => id !== lessonId)
      : [...current.completedIds, lessonId];
    try {
      await setDoc(doc(db, 'classProgress', safeKey), {
        ownerId: activeUser.uid,
        classKey: safeKey,
        completedIds: nextIds,
        memoMap: current.memoMap || {},
        updatedAt: new Date().toISOString()
      });
      showToast(exists ? `${lessonId} 완료 표시를 해제했습니다.` : `${lessonId} 수업 완료로 기록했습니다.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `classProgress/${safeKey}`);
    }
  };

  const activePinnedLessonId = urlLessonId || classroomConfig.pinnedLessonId || '';

  const value = {
    user,
    authReady,
    isTeacher,
    authFallback,
    standaloneUrl: getStandaloneUrl(),
    role,
    setRole,
    boardDark,
    toggleBoardDark: () => {
      setBoardDark((prev) => {
        const next = !prev;
        showToast(next ? '칠판모드(눈부심 방지)를 켰습니다.' : '밝은 레트로 모드로 전환했습니다.');
        return next;
      });
    },
    toastMsg,
    showToast,
    signIn,
    signOut,
    myReflections,
    allReflections,
    myCounselings,
    allCounselings,
    myWorkbenches,
    allWorkbenches,
    mySurveys,
    allSurveys,
    classProgressMap,
    classroomConfig,
    activePinnedLessonId,
    pinTodayLesson,
    saveLessonLinkOverride,
    saveShowcaseOverride,
    saveReflection,
    deleteReflection,
    saveCounseling,
    updateCounselingTeacher,
    saveWorkbench,
    deleteWorkbench,
    saveSurvey,
    toggleLessonDone
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
