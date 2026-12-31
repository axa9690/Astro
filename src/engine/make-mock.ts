/** Regenerates the sample report data from the engine: `npm run mock:regen`. Run it after any change to report content or shape. */
import { writeFileSync } from 'node:fs';
import { buildReport, type PersonInput } from './build-report';
import { validateReport } from '../types/report';
const person: PersonInput = { name: 'Ravi Kiran Sharma', gender: 'male', birthDate: '1992-07-12', birthTime: '06:20', placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata', answers: { focus: 'career', second: 'finances', decision: 'change' } };
const data = buildReport(person);
data.meta.isSample = true;
validateReport(data);
writeFileSync(new URL('../data/mock-chart.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
console.log('ok');
