import json, sys
src = open(__file__.replace('live_remaining.py', 'live_coaching.py')).read().split("day = sys.argv")[0]
g = {'__file__': __file__.replace('live_remaining.py', 'live_coaching.py')}
exec(src, g)
call, show = g['call'], g['show']
day = sys.argv[1] if len(sys.argv) > 1 else '2026-11-30'
run_activity = int(sys.argv[2]) if len(sys.argv) > 2 else None

for name, args in [('get_heat_altitude_acclimation', {'date': day}),
                   ('get_fastest_splits', {'startDate': '2026-03-19', 'endDate': day, 'numberOfBests': 1}),
                   ('get_personal_record_candidates', {}), ('get_one_rep_max', {'date': day}),
                   ('get_strength_benchmarks', {}), ('get_jetlag_status', {'date': day}),
                   ('get_primary_event', {}), ('get_courses', {})]:
    show(name, *call(name, args), 250)

event = {'eventName': 'TEST MCP event - видалити', 'date': '2027-11-20', 'eventType': 'running', 'race': True,
         'eventTimeLocal': {'startTimeHhMm': '09:00', 'timeZoneId': 'Europe/Rome'},
         'completionTarget': {'value': 42195, 'unit': 'meter', 'unitType': 'distance'},
         'eventPrivacy': {'label': 'PRIVATE', 'isShareable': False},
         'eventCustomization': {'isPrimaryEvent': False, 'isTrainingEvent': False}}
err, t = call('create_calendar_event', {'event': event}); show('create_calendar_event', err, t, 120)
ev = json.loads(t)
ev['eventCustomization']['customGoal'] = {'value': 12600, 'unit': 'second', 'unitType': 'time'}
show('update_calendar_event', *call('update_calendar_event', {'eventId': ev['id'], 'event': ev}))
listed = json.loads(call('get_calendar_events', {'startDate': '2027-11-01', 'endDate': '2027-11-30'})[1])
print('event goal after update:', [(e['id'], e['eventCustomization'].get('customGoal')) for e in listed])
show('delete_calendar_event', *call('delete_calendar_event', {'eventId': ev['id']}))
print('events left:', json.loads(call('get_calendar_events', {'startDate': '2027-11-01', 'endDate': '2027-11-30'})[1]))

err, t = call('create_manual_activity', {'activityName': 'TEST MCP - видалити', 'activityTypeKey': 'running',
                                        'startTimeInGMT': '2026-11-30T05:00:00.000', 'elapsedDurationInSecs': 600,
                                        'distanceInMeters': 1000})
aid = json.loads(t)['activityId']
try:
    show('set_activity_description', *call('set_activity_description', {'activityId': aid, 'description': 'опис від коуча'}))
    walking = [x for x in json.loads(call('get_activity_types', {})[1]) if x['typeKey'] == 'walking'][0]
    show('set_activity_type', *call('set_activity_type', {'activityId': aid, 'typeId': walking['typeId'],
                                                          'typeKey': 'walking', 'parentTypeId': walking['parentTypeId']}))
    a = json.loads(call('get_activity', {'activityId': aid})[1])
    print('activity after edits:', a.get('description'), a.get('activityTypeDTO', {}).get('typeKey'))
finally:
    show('delete test activity', *call('delete_activity', {'activityId': aid}), 60)

err, t = call('create_gear', {'gearType': 'SHOES', 'brand': 'TEST', 'model': 'MCP', 'name': 'TEST MCP - видалити',
                              'firstUseDate': '2026-11-30', 'maxUsageDistanceKm': 700})
show('create_gear', err, t, 200)
uuid = json.loads(t)['uuid']
try:
    err, t = call('update_gear', {'gearUuid': uuid, 'notes': 'нотатка', 'maxUsageDistanceKm': 650})
    gd = json.loads(t); print('gear after update:', gd.get('notes'), gd.get('maxUsageDistanceMeters'), gd.get('associatedActivityTypes'))
    show('set_gear_status', *call('set_gear_status', {'gearUuid': uuid, 'status': 'RETIRED'}))
    print('status:', json.loads(call('get_gear_details', {'gearUuid': uuid})[1]).get('gearStatusName'))
finally:
    show('delete_gear', *call('delete_gear', {'gearUuid': uuid}))
    show('gear after delete', *call('get_gear_details', {'gearUuid': uuid}), 80)

gpx = ('<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="mcp" xmlns="http://www.topografix.com/GPX/1/1">'
       '<trk><name>TEST MCP import</name><trkseg>' +
       ''.join(f'<trkpt lat="{45.4642 + i * 0.0005:.6f}" lon="9.1900"><ele>120</ele></trkpt>' for i in range(20)) +
       '</trkseg></trk></gpx>')
err, t = call('import_course', {'fileName': 'test-mcp.gpx', 'content': gpx, 'courseName': 'TEST MCP import - видалити'})
show('import_course', err, t, 150)
created = [json.loads(t)['courseId']] if not err else []
if run_activity:
    err, t = call('convert_activity_to_course', {'activityId': run_activity}); show('convert_activity_to_course', err, t, 150)
    course = json.loads(t); course['courseName'] = 'TEST MCP convert - видалити'
    err, t = call('create_course', {'course': course}); show('create_course', err, t, 150)
    if not err: created.append(json.loads(t)['courseId'])
for cid in created:
    show(f'delete_course {cid}', *call('delete_course', {'courseId': cid}))
print('courses left:', [c['courseName'] for c in json.loads(call('get_courses', {})[1])])

push_workout = int(sys.argv[3]) if len(sys.argv) > 3 else None
if push_workout:
    show('push_workout_to_device', *call('push_workout_to_device', {'workoutId': push_workout}), 300)
show('send_scheduled_workouts_to_devices', *call('send_scheduled_workouts_to_devices', {}))
g['p'].stdin.close(); g['p'].terminate()
