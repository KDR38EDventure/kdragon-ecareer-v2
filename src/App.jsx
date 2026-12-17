import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import TeacherView from './components/TeacherView';
import StudentView from './components/StudentView';
import ParentView from './components/ParentView';
import AboutView from './components/AboutView';
import { LessonDetailModal, LessonLinkEditModal, MindfulModal, QrModal } from './components/Modals';

function AppShell() {
  const { role, toastMsg, showToast } = useApp();
  const [mindfulOpen, setMindfulOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [lessonModal, setLessonModal] = useState(null);
  const [editLinkModal, setEditLinkModal] = useState(null);

  return (
    <div className="page-shell">
      <Header
        onOpenMindful={() => setMindfulOpen(true)}
        onOpenQr={() => setQrOpen(true)}
      />

      <main className="main-content">
        <div className="container">
          {role === 'teacher' && (
            <TeacherView
              onOpenLesson={(lesson, mode, classKey) =>
                setLessonModal({ lesson, mode, classKey })
              }
              onOpenEditLink={(lesson, classKey) =>
                setEditLinkModal({ lesson, classKey })
              }
              onOpenQr={() => setQrOpen(true)}
            />
          )}
          {role === 'student' && <StudentView />}
          {role === 'parent' && <ParentView />}
          {role === 'about' && <AboutView />}
        </div>
      </main>

      <footer className="site-footer no-print">
        <div className="container">
          <div className="footer-inner">
            <div className="flex-wrap" style={{ gap: 14 }}>
              <img
                src="/brand/horizontal_sig.png"
                alt="KDRAGON EDUCATION 시그니처 로고"
                style={{ height: 42, width: 'auto' }}
              />
              <div>
                <div className="fw-800 text-sm">KDRAGON E-Career Lab v2.1</div>
                <div className="text-xs muted">
                  화성 장안여자중학교 미래진로부 권대륜(DR K) · 이커리어 6단계 × CASEL SEL 진로·기업가정신 플랫폼
                </div>
              </div>
            </div>
            <div className="text-xs muted">
              EST. 2026 · 밝은 레트로 에디션 · 교사·학생·학부모 통합 워크스페이스
            </div>
          </div>
        </div>
      </footer>

      {mindfulOpen && <MindfulModal onClose={() => setMindfulOpen(false)} />}
      {qrOpen && <QrModal onClose={() => setQrOpen(false)} onToast={showToast} />}
      {lessonModal && (
        <LessonDetailModal
          lesson={lessonModal.lesson}
          mode={lessonModal.mode}
          classKey={lessonModal.classKey}
          onClose={() => setLessonModal(null)}
          onToast={showToast}
        />
      )}
      {editLinkModal && (
        <LessonLinkEditModal
          lesson={editLinkModal.lesson}
          classKey={editLinkModal.classKey}
          onClose={() => setEditLinkModal(null)}
        />
      )}

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
