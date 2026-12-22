import { useState } from 'react';
import { Link, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import { Target, BookOpen, Trophy, CheckCircle, Lock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { miniLessons, challengeCategories } from '@/lib/courseCatalog';
import { demoChallenges, demoCompletedLessons, demoSubmissions, demoProgress, getDemoChallengeStatus, DemoChallenge } from '@/lib/studentDemo';
import { StudentDemoContext } from '@/contexts/StudentDemoContext';
import { SalesROILesson } from '@/components/MiniLessons/SalesROILesson';
import { SocialMediaLesson } from '@/components/MiniLessons/SocialMediaLesson';
import { NetworkingLesson } from '@/components/MiniLessons/NetworkingLesson';
import { CreativityLesson } from '@/components/MiniLessons/CreativityLesson';
import NotFound from './NotFound';

function DemoNotice() {
  return <div className="border-b bg-primary/10"><div className="container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
    <p className="text-sm"><strong>Student demo</strong> · Fictional sample work. Read-only; no real student records are changed.</p>
    <Button variant="ghost" size="sm" asChild><Link to="/">Exit Demo</Link></Button>
  </div></div>;
}

function SampleWork({ challenge }: { challenge: DemoChallenge }) {
  const submission = demoSubmissions.find(item => item.challengeId === challenge.id);
  if (!submission) return null;
  return <section className="space-y-4 border-t pt-5">
    <h3 className="font-semibold text-lg">Sample Student Submission</h3>
    <Badge variant="outline">Fictional example · Written evidence</Badge>
    <p>{submission.text}</p>
    <div className="rounded-lg bg-muted p-4"><h4 className="font-semibold mb-2">Evidence / Results</h4><p>{submission.evidence}</p></div>
    <div><h4 className="font-semibold mb-2">Reflection</h4><p className="text-muted-foreground">{submission.reflection}</p></div>
  </section>;
}

function DemoDashboard({ portfolioOnly = false }: { portfolioOnly?: boolean }) {
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState<DemoChallenge | null>(null);
  const { toast } = useToast();
  const requestedTab = params.get('tab');
  const tab = portfolioOnly ? 'portfolio' : ['lessons', 'challenges', 'portfolio'].includes(requestedTab || '') ? requestedTab! : 'lessons';
  const category = params.get('category') || 'all';
  const visibleChallenges = demoChallenges.filter(item => category === 'all' || item.category === category);
  const shareUrl = `${window.location.origin}/demo/portfolio`;
  const changeParam = (key: string, value: string) => setParams(previous => { const next = new URLSearchParams(previous); next.set(key, value); return next; });
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); toast({ title: 'Sample portfolio link copied', description: 'Anyone with this link can view the fictional sample without signing in.' }); }
    catch { toast({ title: 'Copy the link below', description: 'Automatic copying is unavailable. Select the sample portfolio link and copy it.', variant: 'destructive' }); }
  };
  const portfolio = <div className="space-y-6">
    <div className="text-center"><h2 className="text-3xl font-heading font-bold">Alex Morgan’s Sample Portfolio</h2><p className="text-muted-foreground mt-2">Five fictional challenges, written evidence, and honest reflections.</p></div>
    <Card><CardContent className="p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="font-semibold">Share this working sample</p><Button onClick={copyLink}>Copy Sample Portfolio Link</Button></div>
      <Input aria-label="Sample portfolio link" readOnly value={shareUrl} onFocus={event => event.target.select()} />
      <p className="text-sm text-muted-foreground">No account required. This link shares only made-up sample content.</p>
    </CardContent></Card>
    <div className="grid md:grid-cols-2 gap-6">{demoSubmissions.map(submission => {
      const challenge = demoChallenges.find(item => item.id === submission.challengeId)!;
      return <Card key={challenge.id}><CardHeader><Badge variant="secondary" className="w-fit">{challenge.categoryTitle}</Badge><CardTitle className="text-xl">{challenge.title}</CardTitle></CardHeader><CardContent className="space-y-4"><p>{submission.text}</p><p className="text-sm text-muted-foreground"><strong>Reflection: </strong>{submission.reflection}</p><Button variant="outline" onClick={() => setSelected(challenge)}>View Sample Work</Button></CardContent></Card>;
    })}</div>
  </div>;

  return <div className="min-h-screen bg-background">
    <DemoNotice />
    <header className="border-b bg-card/50"><div className="container mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
      <Link to="/demo" className="flex items-center gap-3"><Target className="text-primary h-7 w-7" /><span className="font-heading text-xl font-bold">Fail Forward™</span></Link>
      <div className="flex items-center gap-2"><Badge variant="secondary">Sample Student</Badge><span className="font-semibold">Alex Morgan</span></div>
    </div></header>
    <main className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      {!portfolioOnly && <>
        <div className="text-center max-w-3xl mx-auto"><h1 className="font-heading text-3xl md:text-4xl font-bold mb-4">Learn by trying. Grow by failing.</h1><p className="text-lg text-muted-foreground">Explore a student dashboard with completed lessons, sample work, and upcoming challenges. Try the Lessons, Challenges, and Portfolio tabs.</p></div>
        <div className="grid sm:grid-cols-3 gap-4">{[
          ['3/4', 'Lessons Complete', BookOpen], ['5/20', 'Challenges Completed', Trophy], [`${demoProgress}%`, 'Course Progress', Target]
        ].map(([value, label, Icon]) => { const StatIcon = Icon as typeof Target; return <Card key={String(label)}><CardContent className="p-6 text-center"><StatIcon className="h-7 w-7 text-primary mx-auto mb-3" /><p className="text-2xl font-bold">{String(value)}</p><p className="text-sm text-muted-foreground">{String(label)}</p></CardContent></Card>; })}</div>
        <div className="rounded-lg border p-5 space-y-3"><h2 className="font-semibold">Sample Completion Milestones</h2><div className="flex flex-wrap gap-2"><Badge variant="secondary"><CheckCircle className="h-4 w-4 mr-2" />Sales lesson complete</Badge><Badge variant="secondary"><CheckCircle className="h-4 w-4 mr-2" />Marketing lesson complete</Badge><Badge variant="secondary"><CheckCircle className="h-4 w-4 mr-2" />Networking lesson complete</Badge><Badge variant="outline">First challenge completed</Badge></div><Progress value={demoProgress} aria-label="Sample course progress" /><p className="text-sm text-muted-foreground">Progress is based on 4 lessons and the 20-challenge course target. Browse all 40 available challenges below.</p></div>
      </>}
      {portfolioOnly ? <><div className="text-center"><Button asChild variant="outline"><Link to="/demo">Explore Full Student Demo <ArrowRight className="h-4 w-4 ml-2" /></Link></Button></div>{portfolio}</> :
        <Tabs value={tab} onValueChange={value => changeParam('tab', value)}>
          <TabsList className="grid grid-cols-3 w-full max-w-lg mx-auto mb-6"><TabsTrigger value="lessons">Lessons</TabsTrigger><TabsTrigger value="challenges">Challenges</TabsTrigger><TabsTrigger value="portfolio">Portfolio</TabsTrigger></TabsList>
          <TabsContent value="lessons" className="space-y-6">
            <div className="text-center"><h2 className="text-3xl font-heading font-bold">Mini-Lessons</h2><p className="text-muted-foreground mt-2">Three completed lessons; creativity is still upcoming. Review the actual course material and sample reflections.</p></div>
            <div className="grid md:grid-cols-2 gap-6">{miniLessons.map(lesson => <Card key={lesson.id}><CardHeader><Badge variant={demoCompletedLessons.includes(lesson.id) ? 'secondary' : 'outline'} className="w-fit">{demoCompletedLessons.includes(lesson.id) ? 'Completed' : 'Upcoming'}</Badge><CardTitle>{lesson.title}</CardTitle><CardDescription>{lesson.description} · {lesson.duration}</CardDescription></CardHeader><CardContent className="space-y-4"><div className="flex flex-wrap gap-2">{lesson.topics.map(topic => <Badge variant="outline" key={topic}>{topic}</Badge>)}</div><Button variant="outline" asChild><Link to={`/demo/lessons/${lesson.id}`}>{demoCompletedLessons.includes(lesson.id) ? 'Review Lesson' : 'Preview Lesson'}</Link></Button></CardContent></Card>)}</div>
            <div className="text-center"><Button onClick={() => changeParam('tab', 'challenges')}>Browse Upcoming Challenges</Button></div>
          </TabsContent>
          <TabsContent value="challenges" className="space-y-6">
            <div className="text-center"><h2 className="text-3xl font-heading font-bold">Challenge Library</h2><p className="text-muted-foreground mt-2">All 40 challenges are visible. Creativity challenges remain locked until the creativity lesson is complete. Demo submissions are read-only.</p></div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Challenge categories"><Button variant={category === 'all' ? 'default' : 'outline'} aria-pressed={category === 'all'} onClick={() => changeParam('category', 'all')}>All Challenges</Button>{Object.entries(challengeCategories).map(([key, group]) => <Button key={key} variant={category === key ? 'default' : 'outline'} aria-pressed={category === key} onClick={() => changeParam('category', key)}>{group.title}</Button>)}</div>
            <div className="grid md:grid-cols-2 gap-6">{visibleChallenges.map(challenge => {
              const status = getDemoChallengeStatus(challenge);
              return <Card key={challenge.id} data-testid={`demo-challenge-${challenge.id}`}><CardHeader><div className="flex flex-wrap gap-2"><Badge variant="outline">{challenge.categoryTitle}</Badge><Badge variant={status === 'Completed' ? 'secondary' : 'outline'}>{status === 'Locked' && <Lock className="h-3 w-3 mr-1" />}{status}</Badge></div><CardTitle className="text-xl">{challenge.title}</CardTitle><CardDescription>{challenge.description}</CardDescription></CardHeader><CardContent className="space-y-3"><p className="text-sm text-muted-foreground">{challenge.duration} · {challenge.difficulty}</p>{status === 'Locked' && <p className="text-sm">Complete: {challenge.requiredLessons.filter(id => !demoCompletedLessons.includes(id)).map(id => miniLessons.find(lesson => lesson.id === id)?.title).join(', ')}</p>}<Button variant="outline" onClick={() => setSelected(challenge)}>{status === 'Completed' ? 'View Sample Work' : 'View Challenge'}</Button></CardContent></Card>;
            })}</div>
          </TabsContent>
          <TabsContent value="portfolio">{portfolio}</TabsContent>
        </Tabs>}
    </main>
    <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">{selected && <>
      <DialogHeader><DialogTitle>{selected.title}</DialogTitle><DialogDescription>{selected.categoryTitle} · {getDemoChallengeStatus(selected)} · Read-only demo</DialogDescription></DialogHeader>
      <div className="space-y-4"><div><h3 className="font-semibold mb-1">Your Mission</h3><p>{selected.mission}</p></div><div><h3 className="font-semibold mb-1">Why It Matters</h3><p>{selected.why}</p></div><div><h3 className="font-semibold mb-1">What to Document</h3><p>{selected.document}</p></div><p className="text-sm text-muted-foreground">Required lessons: {selected.requiredLessons.map(id => miniLessons.find(lesson => lesson.id === id)?.title).join(', ')}</p><SampleWork challenge={selected} /><p className="text-sm text-muted-foreground">Explore this sample without submitting or changing work. To do your own activities, create a student account.</p></div>
    </>}</DialogContent></Dialog>
  </div>;
}

function DemoLesson() {
  const { lessonId } = useParams();
  const lessons: Record<string, React.ComponentType> = { '1': SalesROILesson, '2': SocialMediaLesson, '3': NetworkingLesson, '4': CreativityLesson };
  const Lesson = lessonId ? lessons[lessonId] : undefined;
  if (!Lesson) return <NotFound />;
  return <><DemoNotice /><Lesson /></>;
}

export default function DemoStudent() {
  return <StudentDemoContext.Provider value={true}><Routes>
    <Route index element={<DemoDashboard />} />
    <Route path="portfolio" element={<DemoDashboard portfolioOnly />} />
    <Route path="lessons/:lessonId" element={<DemoLesson />} />
    <Route path="*" element={<NotFound />} />
  </Routes></StudentDemoContext.Provider>;
}
