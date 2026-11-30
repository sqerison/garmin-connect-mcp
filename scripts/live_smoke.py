import json, os, subprocess, sys
s = json.load(open(os.path.expanduser('~/.claude/settings.json')))
env = dict(os.environ, **s['mcpServers']['garmin']['env'])
p = subprocess.Popen(['node', '/Users/sqerison/projects/pet-project/garmin-connect-mcp/build/index.js'],
                     stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, text=True)
n = 0
def rpc(method, params=None, notify=False):
    global n
    msg = {'jsonrpc': '2.0', 'method': method}
    if params is not None: msg['params'] = params
    if not notify:
        n += 1; msg['id'] = n
    p.stdin.write(json.dumps(msg) + '\n'); p.stdin.flush()
    if notify: return None
    while True:
        line = p.stdout.readline()
        if not line: raise SystemExit('server closed: ' + p.stderr.read()[-2000:])
        r = json.loads(line)
        if r.get('id') == n: return r
def call(name, args):
    r = rpc('tools/call', {'name': name, 'arguments': args})
    res = r.get('result', {})
    txt = res.get('content', [{}])[0].get('text', '') if res else json.dumps(r.get('error'))
    return res.get('isError', False) or 'error' in r, txt
rpc('initialize', {'protocolVersion': '2024-11-05', 'capabilities': {}, 'clientInfo': {'name': 't', 'version': '0'}})
rpc('notifications/initialized', notify=True)
tools = [t['name'] for t in rpc('tools/list')['result']['tools']]
print('tools', len(tools), [t for t in tools if 'workout' in t or 'calendar' in t])
workout = {"workoutName": "TEST MCP - видалити", "sportType": {"sportTypeId": 1, "sportTypeKey": "running"},
  "workoutSegments": [{"segmentOrder": 1, "sportType": {"sportTypeId": 1, "sportTypeKey": "running"},
    "workoutSteps": [{"type": "ExecutableStepDTO", "stepOrder": 1,
      "stepType": {"stepTypeId": 1, "stepTypeKey": "warmup"},
      "endCondition": {"conditionTypeId": 2, "conditionTypeKey": "time"}, "endConditionValue": 300,
      "targetType": {"workoutTargetTypeId": 1, "workoutTargetTypeKey": "no.target"}}]}]}
err, t = call('create_workout', {'workout': workout}); print('create err', err, t[:200].replace('\n',' '))
wid = json.loads(t)['workoutId']
w = json.loads(call('get_workout', {'workoutId': str(wid)})[1])
w['workoutName'] = 'TEST MCP - оновлено'
err, t = call('update_workout', {'workoutId': wid, 'workout': w}); print('update err', err, t[:120])
print('name after update:', json.loads(call('get_workout', {'workoutId': str(wid)})[1])['workoutName'])
err, t = call('schedule_workout', {'workoutId': wid, 'date': '2026-12-31'}); print('schedule err', err, t[:200].replace('\n',' '))
err, t = call('get_calendar_month', {'year': 2026, 'month': 12})
items = [i for i in json.loads(t).get('calendarItems', []) if i.get('workoutId') == wid]
print('calendar items for test workout:', [(i.get('id'), i.get('date'), i.get('title')) for i in items])
for i in items:
    err, t = call('unschedule_workout', {'scheduleId': i['id']}); print('unschedule err', err, t[:80])
err, t = call('get_calendar_month', {'year': 2026, 'month': 12})
print('left on calendar:', [i for i in json.loads(t).get('calendarItems', []) if i.get('workoutId') == wid])
err, t = call('delete_workout', {'workoutId': wid}); print('delete err', err, t[:80])
err, t = call('get_workout', {'workoutId': str(wid)}); print('get after delete err', err, t[:120])
p.stdin.close(); p.terminate()
