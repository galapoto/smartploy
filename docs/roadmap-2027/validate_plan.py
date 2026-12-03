"""Validate planning structure only; not a product test, readiness approval or CI/deploy."""
from pathlib import Path
import json
import re
from collections import Counter
root=Path(__file__).resolve().parent
q=json.loads((root/'queue/index.json').read_text())
items=q['tasks']; by={t['id']:t for t in items}
assert len(items)==len(by)==75
assert {p.stem for p in (root/'runs').glob('R*.json')}==set(by)
assert set(by)=={f'R{i:03}' for i in range(1,76)}
needs=set(re.findall(r'\| (N\d{2}) \|',(root/'NEEDS.md').read_text()))
assert len(needs)==16
seen=set(); visiting=set()
def visit(i):
    assert i in by, f'Missing dependency {i}'
    assert i not in visiting, f'Cycle at {i}'
    if i in seen: return
    visiting.add(i)
    for d in by[i]['dependencies']: visit(d)
    visiting.remove(i); seen.add(i)
for i,t in by.items():
    visit(i)
    c=json.loads((root/t['card']).read_text())
    for key in ('id','phase','module','need_ids','dependencies','mode','status','outcome','shared_leases_required'):
        assert c[key]==t[key],f'Card/queue mismatch {i} {key}'
    assert set(c['need_ids'])<=needs and c['need_ids']
    assert c['status'] in {'SPECIFIED_PENDING_GATES','SPEC_REQUIRED'} and c['evidence_state']=='NOT_RUN'
    for key in ('inputs','outputs','algorithm_or_contract','actions','acceptance','negative_acceptance','source_candidates','writable_paths_proposed','candidate_test_command','release_target','release_gate','readiness_missing','handoff'):
        assert c[key], f'Missing {i}: {key}'
    assert set(c['source_candidates'])<={f'D{i}' for i in range(1,11)}
    assert c['ordered_steps'][0]['step']=='0' and [s['step'] for s in c['ordered_steps'][-3:]]==['T','D','E']
    assert all(v in c['forbidden'] for v in [c['exclusions']])
    if c['run_budget']['size']=='L': assert c['status']=='SPEC_REQUIRED'
assert set(seen)==set(by)
assert all(f'## {i} — ' in (root/'RUNS.md').read_text() for i in by)
print('PASS: 75 unique cards; all dependencies present and acyclic; all 16 need IDs valid; queue/card status and fields consistent.')
print('Status:', dict(Counter(t['status'] for t in items)))
print('Waves:', dict(Counter(t['phase'] for t in items)))
print('Independent dependency roots (not READY):', ', '.join(t['id'] for t in items if not t['dependencies']))
print('No software test or deployment performed. Owner approval and readiness required.')
