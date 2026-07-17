import { useCallback, useEffect, useState } from 'react';
import { listDocuments, reindexKnowledge } from '@/lib/api';
import { Link } from 'react-router-dom';
import { errorMessage, formatDate, titleCase } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { SelectMenu } from '@/components/ui/select-menu';
import { EmptyState, PageHeader, StatusPill } from './staffUi';
import { RefreshCw, Upload } from 'lucide-react';

const categories = ['product_manuals', 'service_manuals'];

export default function KnowledgeBasePage() {
    const [category, setCategory] = useState('product_manuals');
    const [documents, setDocuments] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [action, setAction] = useState('');

    const loadDocuments = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await listDocuments({ category });
            setDocuments(res.data);
        } catch (err) {
            setError(errorMessage(err, 'Could not load documents.'));
        } finally {
            setLoading(false);
        }
    }, [category]);

    const runReindex = async () => {
        setAction('reindex');
        try {
            toast.loading('Reindexing knowledge base...');
            await reindexKnowledge(category);
            toast.success('Knowledge base reindexed.');
        } catch (err) {
            const message = errorMessage(err, 'Could not reindex knowledge base.');
            toast.error('Could not reindex knowledge base.', { description: message });
        } finally {
            setAction('');
        }
    };

    useEffect(() => {
        loadDocuments();
    }, [loadDocuments]);

    return (
        <div className="flex h-full min-h-0 flex-col p-4 md:p-6">
            <PageHeader
                title="Knowledge Base"
                description="Manage product and service manuals used by retrieval."
                action={
                    <div className="flex gap-2">
                        <Button asChild><Link to="/staff/knowledge-base/new"><Upload className="h-4 w-4" />Add document</Link></Button>
                        <Button variant="outline" disabled={action === 'reindex'} onClick={runReindex}>{action === 'reindex' ? <Spinner /> : <RefreshCw className="h-4 w-4" />}Reindex</Button>
                    </div>
                }
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <Card className="flex min-h-0 flex-1 flex-col rounded-lg">
                <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <CardTitle>Documents</CardTitle>
                            <CardDescription>{loading ? 'Loading...' : `${documents.length} files in ${titleCase(category)}`}</CardDescription>
                        </div>
                        <div className="flex min-w-56 items-center gap-2">
                            <span className="text-xs text-muted-foreground">Filter</span>
                            <SelectMenu
                                value={category}
                                className="h-9 flex-1"
                                options={categories.map((item) => ({ value: item, label: titleCase(item) }))}
                                onChange={setCategory}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="min-h-0 flex-1 space-y-2 overflow-y-auto pb-4">
                    {documents.length === 0 && <EmptyState label="No documents in this category." />}
                    {documents.map((doc) => (
                        <Link
                            key={doc.id}
                            to={`/staff/knowledge-base/${doc.id}`}
                            className="grid gap-3 rounded-md border bg-background p-4 transition-colors hover:bg-muted md:grid-cols-[150px_minmax(0,1fr)_150px_130px]"
                        >
                            <div>
                                <p className="text-sm font-semibold">Version {doc.version || '0'}</p>
                                <p className="text-xs text-muted-foreground">Indexed {formatDate(doc.indexed_at)}</p>
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{doc.title}</p>
                                <p className="mt-1 truncate text-sm text-muted-foreground">{doc.source_path}</p>
                            </div>
                            <div className="text-sm text-muted-foreground">{titleCase(doc.category)}</div>
                            <div className="md:justify-self-end">
                                <StatusPill value={doc.status} />
                            </div>
                        </Link>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}
