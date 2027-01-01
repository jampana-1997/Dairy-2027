const SPREADSHEET_ID = '14nisZQtZG_Ojy5LmDFp8z7TdSlPlMqZw';

const SCHEMAS = {
  'Daily Diary': ['ID','Date','Day','Title','Activities','Office Work','Personal Life','Income','Expenses','Food','Health & Fitness','Learning','Best Moment','Worst Moment','Lessons','Tomorrow Plan','Mood','Personal Thoughts','Photo Link','Created At','Updated At'],
  'Finance Tracker': ['ID','Date','Type','Category','Description','Amount','Payment Mode','Notes','Created At'],
  'Health Tracker': ['ID','Date','Exercise','Food','Water (L)','Sleep (Hours)','Weight (kg)','Notes','Created At'],
  'Learning & Career': ['ID','Date','Topic','Time Spent','What I Learned','Next Step','Status','Notes','Created At'],
  'Important Events': ['ID','Date','Event','Category','Details','Reminder Date','Notes','Created At'],
  'Photos & Memories': ['ID','Date','Title','Photo Link','Memory/Description','Created At'],
  'Reminders': ['ID','Date','Reminder','Due Date','Priority','Status','Notes','Created At'],
  'Goals 2027': ['ID','Goal','Category','Target Date','Progress (%)','Status','Notes','Created At']
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('My Personal Diary 2027')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function setupSheets_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Object.keys(SCHEMAS).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, SCHEMAS[name].length).setValues([SCHEMAS[name]]);
      sh.setFrozenRows(1);
      sh.getRange(1,1,1,SCHEMAS[name].length)
        .setBackground('#172554').setFontColor('#ffffff').setFontWeight('bold');
      sh.autoResizeColumns(1, SCHEMAS[name].length);
    }
  });
  return ss;
}

function getInitialData() {
  const ss = setupSheets_();
  const diary = readRows_(ss.getSheetByName('Daily Diary'));
  const reminders = readRows_(ss.getSheetByName('Reminders'));
  const goals = readRows_(ss.getSheetByName('Goals 2027'));
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const todayRows = diary.filter(r => r.Date === today);
  const month = today.slice(0,7);
  const monthRows = diary.filter(r => String(r.Date || '').slice(0,7) === month);
  const income = sumByMonth_(ss.getSheetByName('Finance Tracker'), month, 'Income');
  const expenses = sumByMonth_(ss.getSheetByName('Finance Tracker'), month, 'Expense');
  return {
    today, diary: diary.slice(-100).reverse(), reminders: reminders.slice(-100).reverse(),
    goals: goals.slice(-100).reverse(),
    stats: { total: diary.length, today: todayRows.length, month: monthRows.length, income, expenses }
  };
}

function readRows_(sh) {
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(String);
  return values.slice(1).filter(row => row.some(v => v !== '' && v !== null))
    .map(row => {
      const obj = {};
      headers.forEach((h,i) => {
        let v = row[i];
        if (v instanceof Date) v = Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
        obj[h] = v;
      });
      return obj;
    });
}

function sumByMonth_(sh, month, type) {
  return readRows_(sh).filter(r => String(r.Date || '').slice(0,7) === month && String(r.Type || '').toLowerCase() === type.toLowerCase())
    .reduce((a,r) => a + (Number(r.Amount) || 0), 0);
}

function saveRecord(sheetName, payload) {
  const schema = SCHEMAS[sheetName];
  if (!schema) throw new Error('Invalid section');
  const ss = setupSheets_();
  const sh = ss.getSheetByName(sheetName);
  const now = new Date();
  const id = payload.ID || Utilities.getUuid();
  const obj = Object.assign({}, payload, {ID:id});
  if (schema.includes('Created At') && !obj['Created At']) obj['Created At'] = now;
  if (schema.includes('Updated At')) obj['Updated At'] = now;
  const headers = sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(String);
  const row = headers.map(h => obj[h] !== undefined ? obj[h] : '');
  const idCol = headers.indexOf('ID') + 1;
  let existingRow = 0;
  if (payload.ID && idCol > 0 && sh.getLastRow() > 1) {
    const ids = sh.getRange(2,idCol,sh.getLastRow()-1,1).getValues().flat();
    const idx = ids.findIndex(x => String(x) === String(payload.ID));
    if (idx >= 0) existingRow = idx + 2;
  }
  if (existingRow) sh.getRange(existingRow,1,1,row.length).setValues([row]);
  else sh.appendRow(row);
  return {ok:true, id};
}

function deleteDiaryRecord(id) {
  const sh = setupSheets_().getSheetByName('Daily Diary');
  const ids = sh.getRange(2,1,Math.max(sh.getLastRow()-1,1),1).getValues().flat();
  const idx = ids.findIndex(x => String(x) === String(id));
  if (idx < 0) return {ok:false};
  sh.deleteRow(idx + 2);
  return {ok:true};
}
