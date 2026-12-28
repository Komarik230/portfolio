'use strict';

function estimate({volume,price,cost,days,rent,pay,other,launch}) {
  const count = volume * days;
  const margin = price - cost;
  const fixed = rent + pay + other;
  const revenue = count * price;
  const variable = count * cost;
  const balance = revenue - variable - fixed;
  const threshold = margin > 0 ? Math.ceil(fixed / (margin * days)) : fixed === 0 ? 0 : null;
  const months = launch === 0 ? 0 : balance > 0 ? Math.ceil(launch / balance) : null;
  return {count, margin, fixed, revenue, variable, balance, threshold, months};
}

function reportText(params, result) {
  const {margin, fixed, threshold} = result;
  const difference = params.volume - threshold;
  const nf = n => Math.abs(n).toLocaleString('ru-RU');
  const cups = n => nf(n) + ' ' + new Intl.PluralRules('ru').select(Math.abs(n)).replace('one','чашку').replace('few','чашки').replace('many','чашек');
  if (margin < 0) return 'На каждой чашке теряется ' + nf(margin) + ' ₽ ещё до оплаты постоянных расходов. Чем выше продажи, тем больше убыток.';
  if (margin === 0) return 'Все деньги от продажи уходят на приготовление чашки. ' + (fixed ? 'На покрытие постоянных расходов ничего не остаётся.' : 'Заработать на продажах при такой цене не получится.');
  if (result.balance === 0) return 'Продажи ровно покрывают текущие расходы. На возврат вложений ничего не остаётся.';
  if (difference < 0) return 'Чтобы покрыть расходы, нужно продавать ещё ' + cups(difference) + ' в день.';
  if (difference > 0) return 'При таком темпе можно продавать на ' + cups(difference) + ' в день меньше и всё ещё покрывать расходы.';
  return 'Если продавать хотя бы на одну чашку в день меньше, денег на покрытие расходов не хватит.';
}

function exportRows(p, r) {
  return [
    ['Показатель сценария','Значение'],
    ['Цена чашки в рублях',p.price],['Расходы на чашку в рублях',p.cost],
    ['Чашек в день',p.volume],['Рабочих дней в месяце',p.days],
    ['Аренда за месяц в рублях',p.rent],['Оплата труда со взносами за месяц в рублях',p.pay],
    ['Остальные расходы за месяц в рублях',p.other],['Вложения в рублях',p.launch],
    ['Чашек в месяц',r.count],['Выручка за месяц в рублях',r.revenue],
    ['Переменные расходы за месяц в рублях',r.variable],['Постоянные расходы за месяц в рублях',r.fixed],
    ['Результат за месяц до налогов в рублях',r.balance],
    ['Минимум чашек в день',r.threshold ?? 'Расходы не покрываются'],
    ['Простой срок возврата вложений в полных месяцах',r.months ?? 'Вложения не возвращаются'],
    ['Методика','Результат = чашки в день × дни × (цена − расходы на чашку) − аренда − оплата труда − остальные расходы'],
    ['Округление','Порог и сроки округлены вверх. Без налогов на выручку или прибыль и стоимости финансирования.'],
    ['Вид данных','Сценарий с постоянным объёмом продаж. Не является прогнозом.']
  ];
}

if (typeof module !== 'undefined') module.exports = {estimate, reportText, exportRows};

if (typeof document !== 'undefined') {
  const byId = id => document.getElementById(id);
  const form = byId('controls');
  const inputs = Array.from(form.querySelectorAll('input'));
  const presets = Array.from(form.querySelectorAll('[data-set]'));
  const formatter = new Intl.NumberFormat('ru-RU');
  const money = n => formatter.format(n).replace('-', '−') + ' ₽';
  const mobile = byId('mobile');
  mobile.hidden = false;

  function update() {
    const params = Object.fromEntries(inputs.map(field => [field.name, field.valueAsNumber]));
    byId('cups').value = params.volume;
    for (const button of presets) {
      button.setAttribute('aria-pressed', Number(button.dataset.set) === params.price ? 'true' : 'false');
    }
    const invalid = inputs.filter(field => !field.validity.valid);
    for (const field of inputs) field.setAttribute('aria-invalid', String(invalid.includes(field)));
    byId('warning').hidden = !invalid.length;
    byId('report').hidden = !!invalid.length;
    byId('save').disabled = !!invalid.length;
    if (invalid.length) {
      const bad = invalid[0];
      const name = bad.labels[0].textContent;
      const message = 'В поле «' + name + '» введите целое число от ' + formatter.format(bad.min) + ' до ' + formatter.format(bad.max) + '.';
      byId('warning').textContent = message;
      mobile.textContent = message;
      return null;
    }
    const result = estimate(params);
    for (const key of ['revenue','variable','fixed']) byId(key).textContent = money(result[key]);
    const balance = (result.balance > 0 ? '+' : '') + money(result.balance);
    byId('balance').textContent = balance;
    byId('balance').classList.toggle('minus',result.balance < 0);
    byId('tip').textContent = reportText(params,result);
    byId('threshold').textContent = result.threshold === null ? 'Недостижим' : formatter.format(result.threshold);
    byId('months').textContent = result.months === null ? 'Не окупается' : result.months === 0 ? 'Нет вложений' : formatter.format(result.months) + ' мес.';
    mobile.textContent = balance + ' за месяц до налогов';
    return {params,result};
  }
  form.addEventListener('input',update);
  form.addEventListener('submit',event => event.preventDefault());
  form.addEventListener('reset',() => queueMicrotask(update));
  for (const button of presets) {
    button.addEventListener('click',() => {
      byId('price').value = button.dataset.set;
      update();
    });
  }
  byId('save').addEventListener('click',() => {
    const state = update();
    if (!state) return;
    const rows = exportRows(state.params,state.result);
    const csv = '\ufeff' + rows.map(row => row.join(';')).join('\r\n') + '\r\n';
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a');
    a.download = 'coffee-moscow.csv';
    a.href = url;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url),2000);
  });
  update();
}
