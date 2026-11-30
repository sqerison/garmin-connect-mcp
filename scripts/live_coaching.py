import json, os, subprocess, sys
s = json.load(open(os.path.expanduser('~/.claude/settings.json')))
env = dict(os.environ, **s['mcpServers']['garmin']['env'])
p = subprocess.Popen(['node', os.path.join(os.path.dirname(__file__), '..', 'build', 'index.js')],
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
    return bool(res.get('isError')) or 'error' in r, txt
def show(label, err, t, k=300): print(f'{label}: err={err}', t[:k].replace('\n', ' '))
rpc('initialize', {'protocolVersion': '2024-11-05', 'capabilities': {}, 'clientInfo': {'name': 't', 'version': '0'}})
rpc('notifications/initialized', notify=True)
day = sys.argv[1] if len(sys.argv) > 1 else '2026-11-30'
ref_activity = int(sys.argv[2]) if len(sys.argv) > 2 else None

for name, args in [('get_running_tolerance', {'startDate': '2026-11-01', 'endDate': day}),
                   ('get_training_load_balance', {'date': day}),
                   ('get_running_economy', {'date': day}),
                   ('get_stamina_curve', {'date': day, 'sportType': 'running'})]:
    show(name, *call(name, args), 400)

err, t = call('get_heart_rate_zones', {}); show('get_heart_rate_zones', err, t, 600)
zones = json.loads(t)
err, t = call('update_heart_rate_zones', {'zones': zones}); show('update_heart_rate_zones (unchanged)', err, t)
print('zones identical after round trip:', json.loads(call('get_heart_rate_zones', {})[1]) == zones)

workout = {"workoutName": "TEST MCP - видалити", "sportType": {"sportTypeId": 1, "sportTypeKey": "running"},
  "workoutSegments": [{"segmentOrder": 1, "sportType": {"sportTypeId": 1, "sportTypeKey": "running"},
    "workoutSteps": [{"type": "ExecutableStepDTO", "stepOrder": 1,
      "stepType": {"stepTypeId": 1, "stepTypeKey": "warmup"},
      "endCondition": {"conditionTypeId": 2, "conditionTypeKey": "time"}, "endConditionValue": 300,
      "targetType": {"workoutTargetTypeId": 1, "workoutTargetTypeKey": "no.target"}}]}]}
wid = json.loads(call('create_workout', {'workout': workout})[1])['workoutId']
call('schedule_workout', {'workoutId': wid, 'date': '2026-12-31'})
items = lambda: [i for i in json.loads(call('get_calendar_month', {'year': 2026, 'month': 12})[1]).get('calendarItems', []) if i.get('workoutId') == wid]
sid = items()[0]['id']
show('reschedule_workout', *call('reschedule_workout', {'scheduleId': sid, 'date': '2026-12-30'}))
print('after reschedule:', [(i['id'], i['date']) for i in items()])
for i in items(): call('unschedule_workout', {'scheduleId': i['id']})
show('delete test workout', *call('delete_workout', {'workoutId': wid}), 80)

if ref_activity:
    ref = json.loads(call('get_activity_exercise_sets', {'activityId': ref_activity})[1])
    active = [x for x in ref.get('exerciseSets', []) if x.get('setType') == 'ACTIVE'][:1]
    print('reference set:', json.dumps(active)[:400])
    err, t = call('create_manual_activity', {'activityName': 'TEST MCP sets - видалити', 'activityTypeKey': 'strength_training',
                                            'startTimeInGMT': '2026-11-30T05:00:00.000', 'elapsedDurationInSecs': 600})
    show('create_manual_activity', err, t, 200)
    aid = json.loads(t)['activityId']
    try:
        new_set = dict(active[0], repetitionCount=8, weight=60000.0, startTime='2026-11-30T05:01:00.0')
        payload = {'activityId': aid, 'exerciseSets': [new_set]}
        show('set_activity_exercise_sets', *call('set_activity_exercise_sets', {'activityId': aid, 'exerciseSets': payload}))
        got = json.loads(call('get_activity_exercise_sets', {'activityId': aid})[1])
        print('sets after write:', [(x.get('setType'), x.get('repetitionCount'), x.get('weight'), x.get('exercises')) for x in got.get('exerciseSets', [])])
    finally:
        show('delete test activity', *call('delete_activity', {'activityId': aid}), 80)
p.stdin.close(); p.terminate()
