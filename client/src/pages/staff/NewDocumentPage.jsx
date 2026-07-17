import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDocument } from '@/lib/api';
import { errorMessage, titleCase } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { SelectMenu } from '@/components/ui/select-menu';
import { DetailHeader } from './staffUi';
import { Upload } from 'lucide-react';

export default function NewDocumentPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ category: 'product_manuals', title: '', file: null });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        if (!form.file) return;
        setLoading(true);
        setError('');
        try {
            await addDocument(form);
            toast.success('Document uploaded.');
            navigate('/staff/knowledge-base');
        } catch (err) {
            const message = errorMessage(err, 'Could not add document.');
            setError(message);
            toast.error('Could not add document.', { description: message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-6">
            <DetailHeader
                backTo="/staff/knowledge-base"
                title="Add Knowledge Document"
                description="Upload a product or service manual as a separate workflow."
            />
            <Card className="mx-auto max-w-2xl rounded-lg">
                <CardHeader>
                    <CardTitle>Document Details</CardTitle>
                    <CardDescription>The file will be parsed into sections and indexed after upload.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-4">
                        {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <SelectMenu
                                value={form.category}
                                options={['product_manuals', 'service_manuals'].map((category) => ({ value: category, label: titleCase(category) }))}
                                onChange={(category) => setForm((current) => ({ ...current, category }))}
                            />
                        </div>
                        <Field label="Title" value={form.title} onChange={(title) => setForm((current) => ({ ...current, title }))} required />
                        <div className="space-y-2">
                            <Label htmlFor="file">File</Label>
                            <Input id="file" type="file" onChange={(event) => setForm((current) => ({ ...current, file: event.target.files?.[0] || null }))} required />
                        </div>
                        <Button type="submit" disabled={loading}>
                            {loading ? <Spinner /> : <Upload className="h-4 w-4" />}
                            {loading ? 'Uploading...' : 'Add document'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

function Field({ label, value, onChange, required = false }) {
    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            <Input value={value} required={required} onChange={(event) => onChange(event.target.value)} />
        </div>
    );
}
