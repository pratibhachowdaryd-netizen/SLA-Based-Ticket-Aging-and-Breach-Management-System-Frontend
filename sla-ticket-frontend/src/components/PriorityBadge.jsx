export default function PriorityBadge({ priority }) { return <span className={`badge priority-${(priority || 'low').toLowerCase()}`}>{priority || 'LOW'}</span>; }
