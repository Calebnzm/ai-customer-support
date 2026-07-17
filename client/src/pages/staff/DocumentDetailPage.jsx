import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { deleteDocument, getDocument, replaceDocumentFile, updateDocument } from '@/lib/api';
import { errorMessage, formatDate, titleCase } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { SelectMenu } from '@/components/ui/select-menu';
import { Badge, DetailHeader, EmptyState, StatusPill } from './staffUi';
import { Edit3, Save, Trash2, Upload, X } from 'lucide-react';

export default function DocumentDetailPage() {
    const { documentId } = useParams();
    const navigate = useNavigate();
    const [detail, setDetail] = useState(null);
    const [draft, setDraft] = useState(null);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [action, setAction] = useState('');

    const loadDetail = useCallback(async () => {
        setError('');
        try {
            const res = await getDocument(documentId);
            setDetail(res.data);
            setDraft(res.data);
            setEditing(false);
        } catch (err) {
            setError(errorMessage(err, 'Could not load document.'));
        }
    }, [documentId]);

    useEffect(() => {
        loadDetail();
    }, [loadDetail]);

    const saveMetadata = async () => {
        setAction('save');
        setActionError('');
        try {
            const res = await updateDocument(documentId, {
                title: draft.title,
                status: draft.status,
            });
            setDetail((current) => ({ ...current, ...res.data }));
            setDraft((current) => ({ ...current, ...res.data }));
            setEditing(false);
            toast.success('Document updated.');
        } catch (err) {
            const message = errorMessage(err, 'Could not save document changes.');
            setActionError(message);
            toast.error('Save failed.');
        } finally {
            setAction('');
        }
    };

    const replaceFile = async (file) => {
        if (!file) return;
        setAction('replace');
        setActionError('');
        try {
            const res = await replaceDocumentFile(documentId, file);
            setDetail(res.data);
            setDraft(res.data);
            setEditing(false);
            toast.success('Document file replaced.');
        } catch (err) {
            const message = errorMessage(err, 'Could not replace document file.');
            setActionError(message);
            toast.error('Replace failed.');
        } finally {
            setAction('');
        }
    };

    const removeDocument = async () => {
        if (!window.confirm('Delete this knowledge-base document?')) return;
        setAction('delete');
        setActionError('');
        try {
            await deleteDocument(documentId);
            toast.success('Document deleted.');
            navigate('/staff/knowledge-base');
        } catch (err) {
            const message = errorMessage(err, 'Could not delete document.');
            setActionError(message);
            toast.error('Delete failed.');
            setAction('');
        }
    };

    return (
        <div className="mx-auto flex h-full min-h-0 max-w-6xl flex-col overflow-hidden p-4 md:p-6">
            <DetailHeader
                backTo="/staff/knowledge-base"
                title={detail?.title || 'Document Detail'}
                description={detail ? `${titleCase(detail.category)} · ${detail.sections.length} sections` : 'Knowledge-base document'}
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            {!detail && <EmptyState label="Loading document..." />}
            {detail && draft && (
                <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
                    <div className="shrink-0 rounded-lg border bg-background p-3 shadow-sm">
                        {actionError && <div className="mb-3 rounded-md bg-destructive/10 p-2 text-sm text-destructive">{actionError}</div>}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-2">
                                <StatusPill value={detail.status} />
                                <Badge>Version {detail.version || '0'}</Badge>
                                <Badge>Updated {formatDate(detail.updated_at)}</Badge>
                                <Badge>Indexed {formatDate(detail.indexed_at)}</Badge>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {!editing && <Button onClick={() => setEditing(true)}><Edit3 className="h-4 w-4" />Edit</Button>}
                                {editing && <Button disabled={action === 'save'} onClick={saveMetadata}>{action === 'save' ? <Spinner /> : <Save className="h-4 w-4" />}{action === 'save' ? 'Saving...' : 'Save changes'}</Button>}
                                {editing && <Button variant="outline" onClick={() => { setDraft(detail); setEditing(false); }}><X className="h-4 w-4" />Cancel</Button>}
                                <Button variant="outline" asChild>
                                    <label className="cursor-pointer">
                                        {action === 'replace' ? <Spinner /> : <Upload className="h-4 w-4" />} {action === 'replace' ? 'Replacing...' : 'Replace file'}
                                        <input type="file" className="hidden" onChange={(event) => replaceFile(event.target.files?.[0])} />
                                    </label>
                                </Button>
                                <Button variant="destructive" disabled={action === 'delete'} onClick={removeDocument}>{action === 'delete' ? <Spinner /> : <Trash2 className="h-4 w-4" />}{action === 'delete' ? 'Deleting...' : 'Delete'}</Button>
                            </div>
                        </div>
                        {editing && (
                            <div className="mt-4 grid gap-3 border-t pt-4 md:grid-cols-2">
                                <Field label="Title" value={draft.title} disabled={false} onChange={(value) => setDraft((current) => ({ ...current, title: value }))} />
                                <div className="space-y-2">
                                    <Label>Status</Label>
                                    <SelectMenu
                                        value={draft.status}
                                        options={[
                                            { value: 'active', label: 'Active' },
                                            { value: 'inactive', label: 'Inactive' },
                                        ]}
                                        onChange={(status) => setDraft((current) => ({ ...current, status }))}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <Card className="min-h-0 flex-1 gap-3 rounded-lg py-4">
                        <CardHeader className="px-4">
                            <CardTitle>Contents</CardTitle>
                            <CardDescription>Extracted document content is read-only.</CardDescription>
                        </CardHeader>
                        <CardContent className="min-h-0 flex-1 px-4">
                            <div className="h-full max-h-[calc(100dvh-17rem)] space-y-5 overflow-y-auto rounded-md border bg-background p-4">
                                {detail.sections.map((section) => (
                                    <section key={section.id} className="space-y-2">
                                        <p className="text-sm font-medium">{section.heading}</p>
                                        <p className="whitespace-pre-wrap text-sm text-muted-foreground">{section.text}</p>
                                    </section>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}

function Field({ label, value, disabled, onChange }) {
    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            <Input value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
        </div>
    );
}
