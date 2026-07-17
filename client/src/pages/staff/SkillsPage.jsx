import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listSkills, reindexSkills } from '@/lib/api';
import { errorMessage, formatDate, titleCase } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { SelectMenu } from '@/components/ui/select-menu';
import { EmptyState, PageHeader, StatusPill } from './staffUi';
import { Plus, RefreshCw } from 'lucide-react';

export default function SkillsPage() {
    const [skills, setSkills] = useState([]);
    const [statusFilter, setStatusFilter] = useState('active');
    const [error, setError] = useState('');
    const [action, setAction] = useState('');

    const loadSkills = useCallback(async () => {
        setError('');
        try {
            const res = await listSkills({ status: statusFilter });
            setSkills(res.data);
        } catch (err) {
            setError(errorMessage(err, 'Could not load skills.'));
        }
    }, [statusFilter]);

    const runReindex = async () => {
        setAction('reindex');
        try {
            toast.loading('Reindexing skills...');
            await reindexSkills();
            toast.success('Skills reindexed.');
        } catch (err) {
            const message = errorMessage(err, 'Could not reindex skills.');
            toast.error('Could not reindex skills.', { description: message });
        } finally {
            setAction('');
        }
    };

    useEffect(() => {
        loadSkills();
    }, [loadSkills]);

    return (
        <div className="flex h-full min-h-0 flex-col p-4 md:p-6">
            <PageHeader
                title="Support Skills"
                description="Manage structured handling skills for specialist agents."
                action={
                    <div className="flex gap-2">
                        <Button asChild><Link to="/staff/skills/new"><Plus className="h-4 w-4" />New skill</Link></Button>
                        <Button variant="outline" disabled={action === 'reindex'} onClick={runReindex}>{action === 'reindex' ? <Spinner /> : <RefreshCw className="h-4 w-4" />}Reindex</Button>
                    </div>
                }
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <Card className="flex min-h-0 flex-1 flex-col rounded-lg">
                <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <CardTitle>Skills</CardTitle>
                            <CardDescription>{skills.length} {titleCase(statusFilter)} skills</CardDescription>
                        </div>
                        <div className="flex min-w-56 items-center gap-2">
                            <span className="text-xs text-muted-foreground">Filter</span>
                            <SelectMenu
                                value={statusFilter}
                                className="h-9 flex-1"
                                options={['active', 'draft', 'archived', 'activation_failed'].map((status) => ({ value: status, label: titleCase(status) }))}
                                onChange={setStatusFilter}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="min-h-0 flex-1 space-y-2 overflow-y-auto pb-4">
                    {skills.length === 0 && <EmptyState label={`No ${titleCase(statusFilter)} skills found.`} />}
                    {skills.map((skill) => (
                        <Link
                            key={skill.id}
                            to={`/staff/skills/${skill.id}`}
                            className="grid gap-3 rounded-md border bg-background p-4 transition-colors hover:bg-muted md:grid-cols-[220px_minmax(0,1fr)_160px_130px]"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{skill.name}</p>
                                <p className="mt-1 text-xs text-muted-foreground">Updated {formatDate(skill.updated_at)}</p>
                            </div>
                            <p className="line-clamp-2 text-sm text-muted-foreground">{skill.description}</p>
                            <p className="text-sm text-muted-foreground">{(skill.owning_agents || [skill.owning_agent]).join(', ')} · {titleCase(skill.domain)}</p>
                            <div className="md:justify-self-end"><StatusPill value={skill.status} /></div>
                        </Link>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}
