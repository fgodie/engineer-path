'use client';

export const dynamic = 'force-static';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { LayoutGrid, List, ArrowRight, ArrowUp, ArrowUpRight, ExternalLink, X, BookOpen, Cable, Clock, HardDrive, Radio, Check, ChevronLeft, Clock3, FlaskConical, Images, Layers, Lightbulb, Network, RotateCcw, Route, Search, Server, TriangleAlert } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { lessons as originalLessons, stages, type Lesson } from './lessons';
import { english as originalEnglish } from './english';
import { addFoundations, foundationEnglish, resources } from './foundations';
import { fieldCases } from './field-cases';
import { CommandPanel } from './command-panel';
import { NightBackdrop } from './night-backdrop';
import { PacketField } from './packet-field';
import { Spotlight } from './spotlight';
import { DeviceInspector } from './device-inspector';
import { PathDiagram } from './path-diagram';
import { LessonFigure } from './lesson-figure';
import { FoundationVisual, hasFoundationVisual } from './foundation-visual';
import { lessonDiagrams } from './lesson-diagrams';
import { commandTranslations, stageEnglish, stageNames, sourceChinese } from './interface-translations';
import { PacketTracerGuide } from './packet-tracer-guide';
import { packetTracerLabForLesson, packetTracerLabs } from './packet-tracer-labs';
import { teaching, type Bi } from './teaching';

type QuizItem = { question: Bi; options: Bi[]; correct: number; explanation: Bi };

// A stable per-question shuffle so the right answer is not always in the same position.
function optionOrder(seed: string, count: number) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function B({ en, zh }: { en: string; zh: string }) {
  // Identical text in both languages (an address, a command) is shown once.
  if (en === zh) return <span className="bi"><span className="bi-en">{en}</span></span>;
  return <span className="bi"><span lang="en" className="bi-en">{en}</span><span lang="zh-CN" className="bi-zh">{zh}</span></span>;
}

function HardwareBackdrop({ track }: { track: 'network' | 'system' }) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  return <img className="hardware-backdrop" src={`${base}/hardware/${track}-cutaway.webp`} alt="" fetchPriority="high" />;
}

function commandText(text: string) {
  return text.split('\n').map(line => commandTranslations[line] ? commandTranslations[line] + ' / ' + line.replace(/^[#!] /, '') : line).join('\n');
}

const lessons = addFoundations(originalLessons);
const english = { ...originalEnglish, ...foundationEnglish };
const workTopics = [
  { id: 'n17', Icon: Cable }, { id: 'n18', Icon: Radio },
  { id: 'n19', Icon: HardDrive }, { id: 's12', Icon: Clock },
];
const referenceTitles = {
  ...sourceChinese,
  ...Object.fromEntries(Object.values(resources).map(({ title }) => [title.en, title.zh])),
};

const views = {
  courses: { en: 'Learning path', zh: '学习路径', Icon: Route },
  packet: { en: 'Packet Tracer labs', zh: 'Packet Tracer 实验', Icon: FlaskConical },
  compare: { en: 'Role comparison', zh: '岗位对照', Icon: Layers },
  resources: { en: 'References', zh: '参考资料', Icon: BookOpen },
} as const;

const tracks = {
  network: { en: 'Network Engineer', zh: '网络工程师', Icon: Network },
  system: { en: 'System Engineer', zh: '系统工程师', Icon: Server },
} as const;

const compactDestinations = {
  courses: ['Courses', '课程'],
  packet: ['Labs', '实验'],
  compare: ['Roles', '岗位'],
  resources: ['Library', '资料库'],
} as const;

type View = keyof typeof views;
type Track = keyof typeof tracks;
type Progress = { completed: string[]; lastOpened: Partial<Record<Track, string>> };

const emptyProgress: Progress = { completed: [], lastOpened: {} };
const progressKey = 'engineer-path-progress-v1';

function changeScreen(update: () => void) {
  if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.startViewTransition(() => flushSync(update));
  } else {
    update();
  }
}

// Position of a lesson within its own stage and track, so out-of-sequence IDs (N01, N16, N02…) still read in order.
function stagePosition(lesson: Lesson) {
  const scope = lessons.filter(item => item.track === lesson.track && item.stage === lesson.stage);
  return { index: scope.findIndex(item => item.id === lesson.id) + 1, total: scope.length };
}

function searchText(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('en');
}

const searchable = new Map(lessons.map(lesson => {
  const translation = english[lesson.id];
  const terms = [
    lesson.id, lesson.title, lesson.en, lesson.summary, translation.summary,
    lesson.lab.command, ...fieldCases[lesson.id].question, ...fieldCases[lesson.id].evidence, ...fieldCases[lesson.id].reasoning,
    ...lesson.sections.flatMap(({ heading, body }) => [heading, body]),
    ...translation.sections.flatMap(({ heading, body }) => [heading, body]),
  ];
  return [lesson.id, searchText(terms.join(' '))];
}));

function readProgress(): Progress {
  try {
    const stored = localStorage.getItem(progressKey);
    if (stored) {
      const data = JSON.parse(stored);
      return {
        completed: Array.isArray(data?.completed) ? lessons.filter(lesson => data.completed.includes(lesson.id)).map(lesson => lesson.id) : [],
        lastOpened: {
          network: lessons.find(lesson => lesson.track === 'network' && lesson.id === data?.lastOpened?.network)?.id,
          system: lessons.find(lesson => lesson.track === 'system' && lesson.id === data?.lastOpened?.system)?.id,
        },
      };
    }
  } catch {
    // A blocked or invalid storage entry should leave the site usable.
  }
  return emptyProgress;
}

export default function Home() {
  const [track, setTrack] = useState<Track>('network');
  const [selected, setSelected] = useState<Lesson | null>(null);
  const [reviewTrail, setReviewTrail] = useState<Lesson[]>([]);
  const [view, setView] = useState<View>('courses');
  const [packetLabId, setPacketLabId] = useState<string>();
  const [catalogLayout, setCatalogLayout] = useState<'cards' | 'list'>('cards');
  const [query, setQuery] = useState('');
  const [unfinished, setUnfinished] = useState(false);
  const [progress, setProgress] = useState<Progress>(emptyProgress);

  useEffect(() => {
    // Browser-only storage becomes available after the static page hydrates.
    // oxlint-disable-next-line react/react-compiler
    setProgress(readProgress());
  }, []);

  function saveProgress(next: Progress) {
    setProgress(next);
    try {
      localStorage.setItem(progressKey, JSON.stringify(next));
    } catch {
      // Keep progress available for the current visit if storage is blocked.
    }
  }

  function navigate(nextView: View, prepare?: () => void) {
    changeScreen(() => {
      prepare?.();
      setView(nextView);
      setSelected(null);
      setReviewTrail([]);
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  }

  function chooseTrack(nextTrack: Track) {
    navigate('courses', () => {
      setTrack(nextTrack);
      setQuery('');
    });
  }

  function openPacketLab(id: string) {
    navigate('packet', () => setPacketLabId(id));
  }

  function openLesson(lesson: Lesson, trail: Lesson[] = []) {
    changeScreen(() => {
      setReviewTrail(trail);
      saveProgress({ ...progress, lastOpened: { ...progress.lastOpened, [lesson.track]: lesson.id } });
      if (view === 'courses') setTrack(lesson.track);
      setSelected(lesson);
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  }

  function toggleCompleted() {
    if (!selected) return;
    const completed = progress.completed.includes(selected.id)
      ? progress.completed.filter(id => id !== selected.id)
      : [...progress.completed, selected.id];
    saveProgress({ ...progress, completed });
  }

  const trackLessons = lessons.filter(lesson => lesson.track === track);
  const doneCount = trackLessons.filter(lesson => progress.completed.includes(lesson.id)).length;
  const resumeLesson = trackLessons.find(lesson => lesson.id === progress.lastOpened[track] && !progress.completed.includes(lesson.id))
    ?? trackLessons.find(lesson => !progress.completed.includes(lesson.id));
  const terms = searchText(query.trim()).split(/\s+/).filter(Boolean);
  const results = (terms.length ? lessons : trackLessons).filter(lesson =>
    (!unfinished || !progress.completed.includes(lesson.id)) &&
    terms.every(term => searchable.get(lesson.id)?.includes(term)),
  );
  const visibleStages = stages.filter(stage => results.some(lesson => lesson.stage === stage.key));
  const selectedTrack = selected && lessons.filter(lesson => lesson.track === selected.track);
  const nextLesson = selected && selectedTrack
    ? selectedTrack[selectedTrack.findIndex(lesson => lesson.id === selected.id) + 1]
    : undefined;

  return <div className="observatory cyber"><Spotlight/>
    <header className="global-header">
      <button type="button" className="wordmark" onClick={() => navigate('courses')} aria-label="Engineer Path · 学习首页"><Network aria-hidden="true"/>Engineer Path</button>
      <nav aria-label="Site navigation / 网站导航" className="global-sections" style={{'--destination': Object.keys(views).indexOf(view)} as React.CSSProperties}>
        {(Object.keys(views) as View[]).map(id => {
          const { Icon, en, zh } = views[id];
          return <button type="button" className="destination" key={id} aria-current={view === id ? 'page' : undefined} onClick={() => navigate(id)}>
            <Icon aria-hidden="true"/><span className="full-destination"><B en={en} zh={zh}/></span>
            <span className="compact-destination"><B en={compactDestinations[id][0]} zh={compactDestinations[id][1]}/></span>
          </button>;
        })}
      </nav>
    </header>
    <main className="main" data-surface={selected ? 'lesson' : view} data-theme-track={selected?.track ?? (view === 'packet' ? 'network' : track)}>
      {selected ? <LessonView key={selected.id} lesson={selected} parentLesson={reviewTrail.at(-1)}
          onBack={() => {
            const parent = reviewTrail.at(-1);
            if (parent) openLesson(parent, reviewTrail.slice(0, -1));
            else navigate(view);
          }} backToPacket={view === 'packet'} onPacketTracer={openPacketLab}
          onOpenLesson={lesson => openLesson(lesson, [...reviewTrail, selected])} completed={progress.completed.includes(selected.id)} onToggleCompleted={toggleCompleted}
          next={nextLesson} onNext={nextLesson ? () => openLesson(nextLesson) : undefined} />
          : <>

            <div className="workspace">
            {view === 'courses' ? <>
            <Tabs className="track-studio" value={track} onValueChange={value => chooseTrack(value as Track)}>
              <TabsList aria-label="Learning tracks / 学习方向" id="track-selector" className="track-tabs">
                {(Object.keys(tracks) as Track[]).map(id => {
                  const { Icon, en, zh } = tracks[id];
                  return <TabsTrigger value={id} key={id} data-direction={id}>
                    <Icon aria-hidden="true" /><B en={en} zh={zh} />
                    <Check className="direction-check" aria-hidden="true" />
                  </TabsTrigger>;
                })}
              </TabsList>
              <TabsContent value={track}>
                <header className="atlas-cover night-cover">
                  <NightBackdrop track={track} scene="orbit"/>
                  <PacketField key={track} track={track}/>
                  <div className="neon-sign" aria-hidden="true"><span>{track === 'network' ? '网络' : '系统'}</span><span>工程</span></div>
                  <div className="atlas-title">
                    <h1><span lang="en" className="bi-en orbital-title">{track === 'network' ? 'Network' : 'Systems'} <em>Engineering</em></span>
                      <span lang="zh-CN" className="bi-zh">{track === 'network' ? '网络工程学习台' : '系统工程学习台'}</span></h1>
                    <p>{track === 'network'
                      ? <B en="Follow a packet from an office laptop to its destination. Learn what to check at each hop." zh="跟随一个数据包从办公电脑走到目的地，逐站学习该检查什么。"/>
                      : <B en="Follow a service from its running process to a working response. Learn how to tell where it stopped." zh="从进程启动一路跟到服务响应，学会判断问题发生在哪一步。"/>}</p>
                    <div className="study-next launch-lesson">
                      <button className="primary-button" onClick={() => openLesson(resumeLesson ?? trackLessons[0])}>
                        <BookOpen aria-hidden="true" size={18}/>
                        <B en={resumeLesson ? (progress.lastOpened[track] ? 'Continue learning' : 'Start learning') : 'Review lessons'}
                          zh={resumeLesson ? (progress.lastOpened[track] ? '继续学习' : '开始学习') : '复习课程'}/>
                        <ArrowRight aria-hidden="true" size={16}/>
                      </button>
                      <span className="launch-topic"><B en={resumeLesson?.en ?? trackLessons[0].en} zh={resumeLesson?.title ?? trackLessons[0].title}/></span>
                    </div>

                  </div>
                  <div className="study-progress">
                    <svg viewBox="0 0 48 48" className="completion-dial" aria-hidden="true"><circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="19" pathLength="100" strokeDasharray={`${100 * doneCount / trackLessons.length} 100`}/></svg>
                    <label htmlFor="track-progress"><B en="Track progress" zh="本方向进度" /></label>
                    <strong>{doneCount} / {trackLessons.length}</strong>
                    <progress id="track-progress" value={doneCount} max={trackLessons.length} />
                    <p><B en="Saved in this browser" zh="进度保存在当前浏览器" /></p>
                  </div>
                </header>
              </TabsContent>
            </Tabs>
                    <nav className="action-dock" aria-label="Track shortcuts / 方向快捷入口">
                      <a className="atlas-inspect" href="#inspect-device"><HardDrive aria-hidden="true"/><span lang="en">Inspect hardware</span><span lang="zh-CN">设备透视</span><ArrowRight size={14} aria-hidden="true"/></a>
                      <a className="atlas-browse" href="#catalog-title"><BookOpen aria-hidden="true"/><span lang="en">Browse {trackLessons.length} lessons</span><span lang="zh-CN">浏览 {trackLessons.length} 节课</span><ArrowRight size={14} aria-hidden="true"/></a>
                      <a className="atlas-questions" href="#work-questions"><Route aria-hidden="true"/><span lang="en">Work questions</span><span lang="zh-CN">按问题选课</span><ArrowRight size={14} aria-hidden="true"/></a>
                    </nav>
            <section data-layout={catalogLayout} className="course-catalog" aria-labelledby="catalog-title">
              <div className="catalog-heading">
                <h2 id="catalog-title"><B en="Course catalog" zh="课程目录" /></h2>
                <output className="catalog-count"><B en={`${results.length} lessons${terms.length ? ' across both tracks' : ''}`} zh={`${results.length} 节课程${terms.length ? ' · 搜索两个方向' : ''}`} /></output>
              </div>
              <div className="catalog-controls">
                <div>
                  <label className="sr-only" htmlFor="lesson-search">Search all lessons / 搜索所有课程</label>
                  <div className="catalog-search">
                    <Search size={18} aria-hidden="true" />
                    <input id="lesson-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search all lessons / 搜索所有课程" />
                  </div>
                </div>
                <div role="group" aria-label="Catalog layout / 目录视图" className="layout-switch">
                  <button type="button" aria-label="Cards / 卡片视图" title="Cards / 卡片视图" aria-pressed={catalogLayout === 'cards'} onClick={()=>setCatalogLayout('cards')}><LayoutGrid size={17}/></button>
                  <button type="button" aria-label="List / 列表视图" title="List / 列表视图" aria-pressed={catalogLayout === 'list'} onClick={()=>setCatalogLayout('list')}><List size={18}/></button>
                </div>
                <label className="catalog-filter"><input type="checkbox" checked={unfinished} onChange={event => setUnfinished(event.target.checked)} /><B en="Unfinished only" zh="只看未完成" /></label>
              </div>
              {!terms.length && visibleStages.length > 1 && <nav className="stage-jumps" aria-label="Jump to stage / 跳到学习阶段">
                {visibleStages.map(stage => {
                  const scope = trackLessons.filter(lesson => lesson.stage === stage.key);
                  const completed = scope.filter(lesson => progress.completed.includes(lesson.id)).length;
                  return <a key={stage.key} href={`#stage-${stage.key}`}>
                    <span className="route-icon" aria-hidden="true">{stage === visibleStages[0] ? <Route/> : stage === visibleStages.at(-1) ? <Layers/> : <Cable/>}</span>
                    <span className="stage-link-title"><B en={stageNames[stage.key]} zh={stage.name}/><ArrowRight size={15} aria-hidden="true"/></span>
                    <span className="stage-completion">{completed} / {scope.length} <span>done · 已完成</span></span>
                    <span className="stage-segments" aria-hidden="true">{scope.map(lesson => <i key={lesson.id} data-complete={progress.completed.includes(lesson.id)}/>)}</span>
                  </a>;
                })}
              </nav>}
              {results.length ? visibleStages.map(stage => <section key={stage.key} id={`stage-${stage.key}`} className="catalog-stage">
                <div className="catalog-stage-heading">
                  <h3><B en={stageNames[stage.key]} zh={stage.name} /></h3>
                  <p><B en={stageEnglish[stage.key].description} zh={stage.description} /></p>
                </div>
                <div className="lesson-grid">
                  {results.filter(lesson => lesson.stage === stage.key).map(lesson => <button type="button" className="lesson-card catalog-card" key={lesson.id} data-complete={progress.completed.includes(lesson.id) || undefined} onClick={() => openLesson(lesson)}>
                    <div className="catalog-card-meta">
                      <span className="lesson-order" title={`Lesson ${stagePosition(lesson).index} of ${stagePosition(lesson).total} in this stage / 本阶段第 ${stagePosition(lesson).index} 课，共 ${stagePosition(lesson).total} 课`}>
                        <span className="order-full"><span lang="en">Lesson {stagePosition(lesson).index}</span> · <span lang="zh-CN">第 {stagePosition(lesson).index} 课</span></span>
                        <span className="order-short" aria-hidden="true">{String(stagePosition(lesson).index).padStart(2, '0')}</span>
                      </span>
                      <span className="lesson-number">{lesson.id.toUpperCase()}</span>
                      {(lessonDiagrams[lesson.id] || hasFoundationVisual(lesson.id)) && <span className="visual-chip"><Images size={13} aria-hidden="true"/>Diagram · 图解</span>}
                    </div>
                    <h4><B en={lesson.en} zh={lesson.title} /></h4>
                    {catalogLayout === 'cards' && <p className="course-preview"><B en={english[lesson.id].summary} zh={lesson.summary}/></p>}
                    <footer>
                      <ArrowRight className="course-open" size={17} aria-hidden="true"/><span><Clock3 size={14} aria-hidden="true" /> {lesson.minutes} min</span>
                      {progress.completed.includes(lesson.id) && <span className="completed-label"><Check size={15} aria-hidden="true" /> Done / 已完成</span>}
                    </footer>
                  </button>)}
                </div>
              </section>) : <div className="catalog-empty" role="status"><Search size={28} aria-hidden="true"/>
                <p><B en="No lessons match. Try a different term or clear the filters." zh="没有符合条件的课程。可以换个关键词或清除筛选。" /></p>
                <button className="study-button" onClick={() => { setQuery(''); setUnfinished(false); }}><B en="Clear filters" zh="清除筛选" /></button>
              </div>}
            </section>
            <div key={track} className="practice-grid inspection-bay">
            <DeviceInspector track={track}/>
            <PathDiagram track={track}/>
            <section className="field-index" aria-labelledby="work-questions">
              <h2 id="work-questions"><B en="Troubleshoot by question" zh="从工作中的问题开始"/></h2>
              <div className="field-links">{workTopics.map(({id, Icon}) => {
                const lesson = trackLessons.find(item => item.id === id);
                if (!lesson) return null;
                const [en, zh] = fieldCases[id].question;
                return <button type="button" key={id} onClick={() => openLesson(lesson)}>
                  <Icon className="field-topic-icon" size={22} aria-hidden="true"/><B en={en} zh={zh}/><ArrowRight size={16} aria-hidden="true"/>
                </button>;
              })}</div>
            </section>
            </div>
            {track === 'network' && <div className="study-lab">
              <FlaskConical size={21} aria-hidden="true" />
              <div><strong><B en="Packet Tracer lab files" zh="Packet Tracer 实验文件" /></strong>
                <p><B en="Three guided labs with screenshots and downloadable .pkt files." zh="三套引导实验，包含截图和可下载的 .pkt 文件。" /></p></div>
              <button className="study-button" onClick={() => openPacketLab(packetTracerLabs[0].id)}><B en="Open guided labs" zh="打开引导实验" /></button>
            </div>}
          </> : view === 'packet' ? <PacketTracerGuide key={packetLabId ?? 'default'} initialLabId={packetLabId}
            onOpenLesson={id => { const lesson = lessons.find(item => item.id === id); if (lesson) openLesson(lesson); }} />
            : view === 'compare' ? <Compare onStart={chooseTrack} /> : <Resources />}
            </div>
          </>}
      <footer className="page-footer">
        <div><strong>Engineer Path</strong><span>Learn. Build. Understand. / 学习 · 实践 · 理解</span></div>
        <nav aria-label="Footer navigation / 页脚导航">
          {(Object.keys(views) as View[]).map(id=><button key={id} onClick={()=>navigate(id)}><B en={compactDestinations[id][0]} zh={compactDestinations[id][1]}/></button>)}
        </nav>
        <button className="back-to-top" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><ArrowUp size={17} aria-hidden="true"/><B en="Back to top" zh="返回顶部"/></button>
      </footer>
    </main>
  </div>;
}
function Topbar({ lesson, children, headerRef }: {
  lesson: Lesson;
  children?: React.ReactNode;
  headerRef?: React.Ref<HTMLElement>;
}) {
  return <header ref={headerRef} className="topbar lesson-topbar">
    <div className="topbar-location">
      <span className="topbar-id">{lesson.id.toUpperCase()}</span>
      <b><B en={lesson.en} zh={lesson.title}/></b>
    </div>
    {children}
  </header>;
}

function LessonView({ lesson: l, parentLesson, onOpenLesson, onBack, backToPacket, next, onNext, onPacketTracer, completed, onToggleCompleted }: {
  lesson: Lesson;
  next?: Lesson;
  parentLesson?: Lesson;
  onOpenLesson: (lesson: Lesson) => void;
  onBack: () => void;
  backToPacket: boolean;
  onNext?: () => void;
  onPacketTracer: (id: string) => void;
  completed: boolean;
  onToggleCompleted: () => void;
}) {
 const [activeChapter,setActiveChapter] = useState(0);
 const [sectionTab,setSectionTab] = useState('read');
 const e=english[l.id];
 const teach=teaching[l.id];
 const quizItems:QuizItem[]=[
   { question:{en:e.quiz.question,zh:l.quiz.question}, options:l.quiz.options.map((zh,i)=>({en:e.quiz.options[i],zh})), correct:l.quiz.correct, explanation:{en:e.quiz.explanation,zh:l.quiz.explanation} },
   ...(teach?.quiz ?? []),
 ];
 const [answers,setAnswers]=useState<(number|null)[]>(()=>quizItems.map(()=>null));
 const answeredCount=answers.filter(a=>a!==null).length;
 const rightCount=answers.filter((a,i)=>a!==null&&a===quizItems[i].correct).length;
 const example=fieldCases[l.id];
 const review=lessons.find(item => item.id === example.review);
 const packetLab=packetTracerLabForLesson(l.id === 'n13' ? 'n01' : l.id);
 const headerRef = useRef<HTMLElement>(null);
 const panelsRef = useRef<HTMLDivElement>(null);

 useEffect(() => {
   if (sectionTab !== 'read') return;
   const sections = Array.from(document.querySelectorAll<HTMLElement>('.chapter-text .lesson-section'));
   function updateChapter() {
     const line = (headerRef.current?.getBoundingClientRect().bottom ?? 64) + 100;
     let current = 0;
     sections.forEach((section,index) => { if (section.getBoundingClientRect().top <= line) current = index; });
     setActiveChapter(current);
   }
   window.addEventListener('scroll', updateChapter, {passive:true});
   updateChapter();
   return () => window.removeEventListener('scroll', updateChapter);
 }, [sectionTab]);

 function revealSection(value: unknown) {
   setSectionTab(String(value));
   requestAnimationFrame(() => {
     const header = headerRef.current;
     const panels = panelsRef.current;
     if (!header || !panels) return;
     const top = window.scrollY + panels.getBoundingClientRect().top - header.offsetHeight - 12;
     window.scrollTo({ top, behavior: 'instant' });
   });
 }

 return <Tabs className="lesson-layout" defaultValue="read" onValueChange={revealSection}>
  <Topbar lesson={l} headerRef={headerRef}>
    <TabsList className="lesson-nav" aria-label="Lesson sections / 课程栏目">
      <TabsTrigger value="read"><BookOpen aria-hidden="true"/><B en="Concepts" zh="知识讲解"/></TabsTrigger>
      <TabsTrigger value="lab"><FlaskConical aria-hidden="true"/><B en="Hands-on lab" zh="动手实验"/></TabsTrigger>
      <TabsTrigger value="quiz"><Check aria-hidden="true"/><B en="Knowledge check" zh="课后自测"/></TabsTrigger>
    </TabsList>
  </Topbar>
  <div className="workspace"><article className="reader">
  <button className="back" onClick={onBack}><ChevronLeft size={16}/><B en={parentLesson ? 'Return to '+parentLesson.en : backToPacket ? 'Back to Packet Tracer labs' : 'Back to learning path'} zh={parentLesson ? '返回原课 · '+parentLesson.title : backToPacket ? '返回 Packet Tracer 实验' : '返回学习路径'}/></button>
  <div className="reader-cover night-cover"><NightBackdrop track={l.track} scene="orbit"/><PacketField track={l.track} variant="cover"/><p className="reader-domain">{l.track === 'network' ? <Network size={17} aria-hidden="true"/> : <Server size={17} aria-hidden="true"/>}<span>{l.id.toUpperCase()}</span><B en={stageNames[l.stage]} zh={stages.find(stage => stage.key === l.stage)?.name ?? l.stage}/><span className="reader-order">Lesson {stagePosition(l).index} of {stagePosition(l).total} · 第 {stagePosition(l).index} / {stagePosition(l).total} 课</span></p><h1><B en={l.en} zh={l.title}/></h1><p className="reader-summary"><B en={e.summary} zh={l.summary}/></p><div className="reader-meta"><span><Clock3 size={15}/>{l.minutes} MIN</span><span><FlaskConical size={15}/>HANDS-ON LAB / 动手实验</span>{(lessonDiagrams[l.id] || hasFoundationVisual(l.id)) && <span><Images size={15}/>VISUAL GUIDE / 图解</span>}</div></div>
  <div ref={panelsRef} className="lesson-panels">
   <TabsContent value="read" className="reading-spread">
    <nav className="chapter-index" aria-label="On this page / 本课目录">
      <strong><B en="In this lesson" zh="本课目录"/></strong>
      {l.sections.map((section,i)=><a key={section.heading} aria-current={activeChapter===i ? 'location' : undefined} href={`#chapter-${i}`}><B en={e.sections[i].heading} zh={section.heading}/></a>)}
    </nav>
    <div className="chapter-text">
    <section className="field-case">
      <p className="case-label"><FlaskConical size={16} aria-hidden="true" /><B en="Worked example" zh="先看一个例子"/></p>
      <h2><B en={example.question[0]} zh={example.question[1]}/></h2>
      <p className="case-evidence"><B en={example.evidence[0]} zh={example.evidence[1]}/></p>
      <details><summary><B en="Walk through the answer" zh="展开看推理过程"/></summary>
        <p><B en={example.reasoning[0]} zh={example.reasoning[1]}/></p>
      </details>
      {review && <button type="button" className="case-review" onClick={() => onOpenLesson(review)}>
        <BookOpen size={16} aria-hidden="true"/><B en={'Review first · '+review.en} zh={'先修回顾 · '+review.title}/>
      </button>}
    </section>
    <div className="objective"><span><B en="By the end of this lesson, you can" zh="学完这一课，你能够"/></span><p><B en={e.objective} zh={l.objective}/></p></div>
    {teach && <aside className="teach-analogy" aria-label="Analogy / 打个比方">
      <span className="teach-label"><Lightbulb size={18} aria-hidden="true"/><B en="Think of it like this" zh="打个比方"/></span>
      <p><B en={teach.analogy.en} zh={teach.analogy.zh}/></p>
    </aside>}
    {teach && <section className="teach-terms" aria-labelledby={`terms-${l.id}`}>
      <h2 id={`terms-${l.id}`}><B en="Key terms" zh="关键术语"/></h2>
      <dl>{teach.terms.map(item=><div key={item.term.en}><dt><B en={item.term.en} zh={item.term.zh}/></dt><dd><B en={item.def.en} zh={item.def.zh}/></dd></div>)}</dl>
    </section>}
    {l.sections.map((section,i)=><section className="lesson-section" id={`chapter-${i}`} key={section.heading}><h2><B en={e.sections[i].heading} zh={section.heading}/></h2><p><B en={e.sections[i].body} zh={section.body}/></p><LessonFigure lessonId={l.id} section={i}/><FoundationVisual lessonId={l.id} section={i}/></section>)}
    {teach && <section className="teach-mistakes" aria-labelledby={`mistakes-${l.id}`}>
      <h2 id={`mistakes-${l.id}`}><TriangleAlert size={20} aria-hidden="true"/><B en="Common mistakes" zh="常见误区"/></h2>
      <ul>{teach.mistakes.map(item=><li key={item.myth.en}>
        <p className="teach-myth"><X size={16} aria-hidden="true"/><span className="sr-only">Mistake / 误区：</span><B en={item.myth.en} zh={item.myth.zh}/></p>
        <p className="teach-fact"><Check size={16} aria-hidden="true"/><span className="sr-only">Correct / 正确：</span><B en={item.fact.en} zh={item.fact.zh}/></p>
      </li>)}</ul>
    </section>}
    <div className="takeaway"><b><B en="Key takeaway" zh="记住这一点"/></b><p><B en={e.takeaway} zh={l.takeaway}/></p></div>
    <h2 className="reference-heading"><B en="Further reading" zh="继续阅读"/></h2>
    <a className="resource-link" href={l.source.url} target="_blank" rel="noreferrer"><B en={l.source.title} zh={referenceTitles[l.source.title]}/><span className="resource-host">{new URL(l.source.url).hostname}<ExternalLink size={15} aria-hidden="true"/></span></a>
    </div>
   </TabsContent>
   <TabsContent value="lab"><section className="lesson-section">
    <h2><B en={e.lab.title} zh={l.lab.title}/></h2>
    <p className="lab-env"><B en={'Environment: '+e.lab.environment} zh={'实验环境：'+l.lab.environment}/></p>
    <ol className="lab-steps">{l.lab.steps.map((step,i)=><li key={step}><B en={e.lab.steps[i]} zh={step}/></li>)}</ol>
    <FoundationVisual lessonId={l.id} lab />
    <CommandPanel code={commandText(l.lab.command)}/>
    <div className="objective"><span><B en="Acceptance criteria" zh="验收标准"/></span><p><B en={e.lab.verify} zh={l.lab.verify}/></p></div>
    {packetLab&&<div className="pt-lesson-link"><div><strong><B en="Build this in Packet Tracer" zh="在 Packet Tracer 中完成本课"/></strong><p><B en="Use the guided topology, exact ports and addresses, verification steps, and troubleshooting tips." zh="按引导查看拓扑、端口、地址、验收步骤和排错提示。"/></p></div><button className="primary-button" onClick={()=>onPacketTracer(packetLab.id)}><B en="Open guided lab" zh="打开引导实验"/><ArrowRight size={17}/></button></div>}
   </section></TabsContent>
   <TabsContent value="quiz"><section className="quiz">
    <p className="overline"><B en="Check your understanding" zh="检查你的理解"/></p>
    <p className="quiz-progress" aria-live="polite"><B en={`${answeredCount} of ${quizItems.length} answered`} zh={`已答 ${answeredCount} / ${quizItems.length} 题`}/></p>
    {quizItems.map((item,qi)=>{
      const answer=answers[qi];
      const order=optionOrder(l.id+'-'+qi,item.options.length);
      return <div className="quiz-item" key={item.question.en} role="group" aria-labelledby={`q-${l.id}-${qi}`}>
        <h2 id={`q-${l.id}-${qi}`}><span className="quiz-number">{qi+1}</span><B en={item.question.en} zh={item.question.zh}/></h2>
        <div className="options">{order.map((oi,pos)=>{
          const option=item.options[oi];
          const result = answer===null ? undefined : oi===item.correct && answer===oi ? 'correct' : answer===oi ? 'wrong' : oi===item.correct ? 'answer' : undefined;
          return <button key={option.en} aria-pressed={answer===oi} data-result={result} className={answer===oi?'selected':''} onClick={()=>setAnswers(prev=>prev.map((v,k)=>k===qi?oi:v))}>
            <span className="answer-key" aria-hidden="true">{result==='correct'||result==='answer'?<Check size={16}/>:result==='wrong'?<X size={16}/>:String.fromCharCode(65+pos)}</span>
            <B en={option.en} zh={option.zh}/>
            {result==='answer'&&<span className="sr-only"> (correct answer / 正确答案)</span>}
          </button>;
        })}</div>
        {answer!==null&&<div aria-live="polite" className={`feedback ${answer===item.correct?'correct':''}`}><b><B en={answer===item.correct?'Correct':'Try again'} zh={answer===item.correct?'回答正确':'再想一想'}/></b><p><B en={item.explanation.en} zh={item.explanation.zh}/></p></div>}
      </div>;
    })}
    {answeredCount===quizItems.length && <div className="quiz-score" role="status">
      <strong><B en={`You got ${rightCount} of ${quizItems.length} right`} zh={`答对 ${rightCount} / ${quizItems.length} 题`}/></strong>
      <p><B en={rightCount===quizItems.length ? 'Well done. Mark the lesson complete or move on to the next one.' : 'Reread the explanations above, then try the questions again.'} zh={rightCount===quizItems.length ? '全部答对！可以标记完成，或进入下一课。' : '先看看上面的解析，再重新作答一次。'}/></p>
      <button type="button" className="study-button" onClick={()=>setAnswers(quizItems.map(()=>null))}><RotateCcw size={16} aria-hidden="true"/><B en="Try again" zh="重新作答"/></button>
    </div>}
   </section></TabsContent>
  </div>
  <div className="reader-end study-actions">
    <button type="button" className="study-button" aria-pressed={completed} onClick={onToggleCompleted}>
      <Check size={17} aria-hidden="true" />
      <B en={completed ? 'Completed · Undo' : 'Mark as complete'} zh={completed ? '已完成 · 撤销' : '标记为已完成'}/>
    </button>
    {onNext && next && <button className="primary-button next-lesson" onClick={onNext}>
      <span className="next-label"><B en={'Next · '+next.en} zh={'下一课 · '+next.title}/></span><ArrowRight size={16} aria-hidden="true"/>
    </button>}
  </div>
  </article></div>
 </Tabs>;
}
function Compare({ onStart }: { onStart: (track: Track) => void }){return <article className="reader role-comparison"><header className="section-cover role-cover"><NightBackdrop track="network" scene="orbit"/><PacketField track="network" variant="cover"/><h1><B en="Two roles, one shared foundation." zh="两种方向，一套共同基础。"/></h1><p className="reader-summary"><B en="Network engineers make connectivity reliable. Systems engineers make compute, identity and services reliable. Responsibilities vary by company and team." zh="Network Engineer 让连接可靠；System Engineer 让计算、身份与服务可靠。具体职责会随公司与团队而变化。"/></p></header><div className="compare-grid"><section><div className="role-hardware"><HardwareBackdrop track="network"/></div><Network/><h2><B en="Network Engineer" zh="网络工程师"/></h2><p><B en="Focus on how data reaches its destination." zh="关注数据如何抵达目标。"/></p><ul><li><B en="Switching, routing, wireless and WANs" zh="交换、路由、无线与广域网"/></li><li><B en="Network segmentation, perimeter security and VPNs" zh="网络分段、边界安全、VPN"/></li><li><B en="Troubleshooting packet loss, latency, routing and links" zh="丢包、延迟、路由与链路排障"/></li><li><B en="Network automation and architecture" zh="网络自动化与架构设计"/></li></ul><button type="button" className="study-button role-start" onClick={()=>onStart('network')}><B en="Start the network track" zh="开始网络方向"/><ArrowRight size={16} aria-hidden="true"/></button></section><section><div className="role-hardware"><HardwareBackdrop track="system"/></div><Server/><h2><B en="System Engineer" zh="系统工程师"/></h2><p><B en="Focus on how services keep running." zh="关注服务如何持续运行。"/></p><ul><li><B en="Windows / Linux and patch management" zh="Windows / Linux 与补丁管理"/></li><li><B en="AD, permissions, virtualization and storage" zh="AD、权限、虚拟化与存储"/></li><li><B en="Backup, monitoring, high availability and disaster recovery" zh="备份、监控、高可用与灾难恢复"/></li><li><B en="Scripting, configuration management and infrastructure as code" zh="脚本、配置管理与基础设施即代码"/></li></ul><button type="button" className="study-button role-start" onClick={()=>onStart('system')}><B en="Start the system track" zh="开始系统方向"/><ArrowRight size={16} aria-hidden="true"/></button></section></div><div className="objective"><span><B en="Shared foundations" zh="共同基础"/></span><p><B en="TCP/IP, DNS, DHCP, security fundamentals, log analysis, scripting, change management and layered troubleshooting. Start with networking fundamentals before choosing a primary track." zh="TCP/IP、DNS、DHCP、基础安全、日志分析、脚本、变更管理与分层排障。建议先学完网络基础，再选择主要方向。"/></p></div><section className="role-collab"><h2><B en="How do both roles investigate an inaccessible website?" zh="遇到“网站打不开”，如何协作？"/></h2><p className="body-copy"><B en="The network team checks routes, links, firewalls and port connectivity. The systems team checks DNS records, service listeners, certificates, application logs and resources. Both use a shared timeline and packet-capture evidence instead of drawing conclusions from ping alone." zh="网络侧检查路由、链路、防火墙与端口连通性；系统侧检查 DNS 记录、服务监听、证书、应用日志与资源。两边用同一时间线和抓包证据定位故障，避免只凭 ping 结果下结论。"/></p></section></article>}
function Resources() {
  const [shelf,setShelf] = useState<'guides'|'readings'>('guides');
  const [filter,setFilter] = useState('');
  const matches = (parts: string[]) => searchText(parts.join(' ')).includes(searchText(filter.trim()));
  const curated = Object.values(resources);
  const guides = curated.filter(r => matches([r.title.en, r.title.zh, r.description.en, r.description.zh, r.url]));
  const readings = Array.from(new Map(lessons.map(lesson => [lesson.source.url, lesson.source])).values())
    .filter(source => !curated.some(resource => resource.url === source.url))
    .filter(source => matches([source.title, referenceTitles[source.title], source.url]));
  return <article className="reader reference-library">
    <header className="section-cover library-cover"><NightBackdrop track="system" scene="orbit"/><PacketField track="system" variant="cover"/><h1><B en="Reference library" zh="学习资料库" /></h1></header>
    <label className="library-search"><Search size={18}/><span className="sr-only">Find a reference / 查找资料</span><input type="search" placeholder="Find a reference / 查找资料" value={filter} onChange={event=>setFilter(event.target.value)}/></label>
    {!filter.trim() && <div className="shelf-switch" role="group" aria-label="Resource collections / 资料分类">
      <button aria-pressed={shelf==='guides'} onClick={()=>setShelf('guides')}><BookOpen size={18}/><B en="Recommended guides" zh="推荐先读"/><strong>{guides.length}</strong></button>
      <button aria-pressed={shelf==='readings'} onClick={()=>setShelf('readings')}><Layers size={18}/><B en="Topic references" zh="按主题阅读"/><strong>{readings.length}</strong></button>
    </div>}
    {!guides.length && !readings.length && <div className="catalog-empty" role="status"><Search size={28} aria-hidden="true"/><p><B en="No references match this search." zh="没有找到匹配的资料。"/></p><button className="study-button" onClick={()=>setFilter('')}><B en="Clear search" zh="清除搜索"/></button></div>}
    {filter.trim() && guides.length > 0 && <h2><B en="Start with these guides" zh="推荐先读" /></h2>}
    {(shelf === 'guides' || filter.trim()) && <div className="reference-grid">
      {guides.map(resource => <a className="reference-card" key={resource.url} href={resource.url} target="_blank" rel="noreferrer">
        <div className="reference-source"><BookOpen size={16} aria-hidden="true" /><span>{new URL(resource.url).hostname}</span><ArrowUpRight size={16} aria-hidden="true" /></div>
        <h3><B {...resource.title} /></h3>
        <p><B {...resource.description} /></p>
      </a>)}
    </div>}
    {filter.trim() && readings.length > 0 && <h2><B en="Further reading by topic" zh="按主题继续阅读" /></h2>}
    {(shelf === 'readings' || filter.trim()) && readings.map(source => <a className="resource-row" key={source.url} href={source.url} target="_blank" rel="noreferrer">
      <BookOpen size={20} aria-hidden="true" />
      <div><B en={source.title} zh={referenceTitles[source.title]} /><small>{new URL(source.url).hostname}</small></div>
    </a>)}
  </article>;
}
