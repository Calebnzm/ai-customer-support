import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { activateSkill, createSkill, deactivateSkill, getSkill, updateSkill } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { DetailHeader } from './staffUi';
import { CheckCircle2, Edit3, Save, X } from 'lucide-react';

const blankSkill = {
    name: '',
    domain: 'general',
    description: '',
    applies_when: '',
    does_not_apply_when: '',
    required_context: [],
    allowed_tools: [],
    forbidden_tools: [],
    first_steps: [],
    escalation_triggers: [],
    handoff_triggers: [],
    resolution_criteria: [],
    customer_response_rules: [],
    internal_note_rules: [],
    examples: [],
};

export default function SkillEditorPage() {
    const { skillId } = useParams();
    const isNew = skillId === undefined;
    const navigate = useNavigate();
    const [draft, setDraft] = useState(blankSkill);
    const [original, setOriginal] = useState(blankSkill);
    const [editing, setEditing] = useState(isNew);
    const [guidance, setGuidance] = useState('');
    const [error, setError] = useState('');
    const [action, setAction] = useState('');

    useEffect(() => {
        if (isNew) return;
        getSkill(skillId)
            .then((res) => {
                const skill = normalizeSkill(res.data);
                setDraft(skill);
                setOriginal(skill);
                setGuidance((skill.first_steps || skill.customer_response_rules || []).join('\n'));
                setEditing(false);
            })
            .catch((err) => {
                const message = errorMessage(err, 'Could not load skill.');
                setError(message);
                toast.error('Could not load skill.', { description: message });
            });
    }, [isNew, skillId]);

    const setField = (name, value) => setDraft((current) => ({ ...current, [name]: value }));

    const save = async () => {
        setAction('save');
        setError('');
        try {
            const payload = cleanSkill(draft, guidance);
            const res = isNew ? await createSkill(payload) : await updateSkill(skillId, payload);
            const skill = normalizeSkill(res.data);
            setDraft(skill);
            setOriginal(skill);
            setEditing(false);
            toast.success(isNew ? 'Skill created.' : 'Skill updated.');
            if (isNew) navigate(`/staff/skills/${res.data.id}`);
        } catch (err) {
            const message = errorMessage(err, 'Could not save skill.');
            setError(message);
            toast.error('Could not save skill.', { description: message });
        } finally {
            setAction('');
        }
    };

    const toggleActivation = async () => {
        const nextAction = draft.status === 'active' ? 'deactivate' : 'activate';
        setAction(nextAction);
        setError('');
        try {
            const res = nextAction === 'activate' ? await activateSkill(skillId) : await deactivateSkill(skillId);
            const skill = normalizeSkill(res.data);
            setDraft(skill);
            setOriginal(skill);
            toast.success(nextAction === 'activate' ? (draft.status === 'archived' ? 'Skill reinstated.' : 'Skill activated.') : 'Skill deactivated.');
        } catch (err) {
            const message = errorMessage(err, `Could not ${nextAction} skill.`);
            setError(message);
            toast.error(`Could not ${nextAction} skill.`, { description: message });
        } finally {
            setAction('');
        }
    };

    return (
        <div className="mx-auto flex h-full min-h-0 max-w-4xl flex-col overflow-hidden p-4 md:p-6">
            <DetailHeader
                backTo="/staff/skills"
                title={isNew ? 'Create Skill' : 'Skill Detail'}
                description="Define when this support skill applies and the steps to follow."
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <Card className="min-h-0 rounded-lg">
                <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <CardTitle>Skill Definition</CardTitle>
                            <CardDescription>Agent ownership, tools, indexing, and routing fields are managed automatically.</CardDescription>
                        </div>
                        {!isNew && (
                            <div className="flex flex-wrap gap-2">
                                {!editing && <Button onClick={() => setEditing(true)}><Edit3 className="h-4 w-4" />Update</Button>}
                                {editing && <Button disabled={action === 'save'} onClick={save}>{action === 'save' ? <Spinner /> : <Save className="h-4 w-4" />}Save changes</Button>}
                                {editing && <Button variant="outline" onClick={() => { setDraft(original); setGuidance((original.first_steps || original.customer_response_rules || []).join('\n')); setEditing(false); }}><X className="h-4 w-4" />Cancel</Button>}
                                <Button variant="outline" disabled={Boolean(action) || editing} onClick={toggleActivation}>
                                    {action === 'activate' || action === 'deactivate' ? <Spinner /> : <CheckCircle2 className="h-4 w-4" />}
                                    {draft.status === 'active' ? 'Deactivate' : draft.status === 'archived' ? 'Reinstate' : 'Activate'}
                                </Button>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="grid min-h-0 gap-4">
                    <Field label="Name" value={draft.name} disabled={!editing} onChange={(value) => setField('name', value)} />
                    <TextField label="Description and when to use it" value={draft.description} disabled={!editing} onChange={(value) => setField('description', value)} rows={7} />
                    <TextField label="Steps" value={guidance} disabled={!editing} onChange={setGuidance} rows={8} />
                    {isNew && (
                        <Button disabled={action === 'save'} onClick={save}>
                            {action === 'save' ? <Spinner /> : <Save className="h-4 w-4" />}
                            Create skill
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

function normalizeSkill(skill) {
    return { ...blankSkill, ...skill };
}

function cleanSkill(skill, guidance = '') {
    const guidanceLines = lines(guidance);
    const payload = {
        ...skill,
        applies_when: skill.description,
        does_not_apply_when: '',
        required_context: [],
        escalation_triggers: [],
        handoff_triggers: [],
        resolution_criteria: [],
        examples: [],
        first_steps: guidanceLines,
        customer_response_rules: guidanceLines,
    };
    for (const field of ['id', 'slug', 'owning_agent', 'owning_agents', 'allowed_tools', 'forbidden_tools', 'priority', 'version', 'status', 'created_at', 'updated_at', 'indexed_at', 'created_by_user_id', 'updated_by_user_id']) {
        delete payload[field];
    }
    return payload;
}

function lines(value) {
    return value.split('\n').map((item) => item.trim()).filter(Boolean);
}

function Field({ label, value, onChange, type = 'text', disabled = false }) {
    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            <Input type={type} value={value ?? ''} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
        </div>
    );
}

function TextField({ label, value, onChange, disabled = false, rows = 3 }) {
    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            <Textarea value={value ?? ''} disabled={disabled} onChange={(event) => onChange(event.target.value)} rows={rows} />
        </div>
    );
}
