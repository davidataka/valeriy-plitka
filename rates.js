// Примерные ставки за работу в рублях. Материалы в расчёт не входят.
const RATES = {
  tiles: [
    { id: 'ceramic', name: 'Керамическая плитка', price: 1800, module: 0.4 },
    { id: 'porcelain', name: 'Керамогранит до 60 × 120 см', price: 2300, module: 0.6 },
    { id: 'large', name: 'Керамогранит свыше 120 см', price: 3400, module: 1.2 },
    { id: 'mosaic', name: 'Мозаика', price: 3900, module: 0.2 }
  ],
  groups: [
    ['plumbing','Сантехника','tap'],
    ['pipes','Трубы и отопление','pipes'],
    ['prep','Подготовка и тёплый пол','select'],
    ['forms','Ниши, люки и душевые','panel'],
    ['edges','Подрезка и затирка','cut'],
    ['other','Другие работы','more']
  ],
  extras: [
    { id: 'mixer', name: 'Установка смесителя', price: 1800, unit: 'шт.', group: 'plumbing' },
    { id: 'sink', name: 'Установка мойки', price: 2500, unit: 'шт.', group: 'plumbing' },
    { id: 'siphon', name: 'Установка сифона', price: 3500, unit: 'шт.', group: 'plumbing' },
    { id: 'leak', name: 'Устранение протечки', price: 1500, unit: 'усл.', group: 'plumbing', from:true },
    { id: 'blockage', name: 'Устранение засора', price: 1500, unit: 'усл.', group: 'plumbing', from:true },
    { id: 'drain', name: 'Прочистка канализации', price: 1500, unit: 'усл.', group: 'plumbing', from:true },
    { id: 'access', name: 'Монтаж сантехнического люка', price: 6500, unit: 'шт.', group: 'plumbing', from:true },
    { id: 'emergency', name: 'Аварийный вызов сантехника', price: 800, unit: 'вызов', group: 'plumbing', from:true },
    { id: 'water', name: 'Монтаж водоснабжения', price: 1000, unit: 'усл.', group: 'pipes', from:true },
    { id: 'reroute', name: 'Перенос труб горячей и холодной воды', price: 1000, unit: 'усл.', group: 'pipes', from:true },
    { id: 'dismantle', name: 'Демонтаж водопровода', price: 1500, unit: 'усл.', group: 'pipes', from:true },
    { id: 'sewer', name: 'Монтаж канализации', price: 1500, unit: 'усл.', group: 'pipes' },
    { id: 'heating', name: 'Монтаж отопления', price: 1800, unit: 'усл.', group: 'pipes', from:true },
    { id: 'radiator', name: 'Установка радиатора', price: 2500, unit: 'шт.', group: 'pipes', from:true },
    { id: 'remove', name: 'Демонтаж старой плитки', price: 450, unit: 'м²', group: 'prep' },
    { id: 'level', name: 'Выравнивание поверхности', price: 650, unit: 'м²', group: 'prep' },
    { id: 'waterproof', name: 'Гидроизоляция', price: 500, unit: 'м²', group: 'prep' },
    { id: 'warm', name: 'Монтаж тёплого пола', price: 600, unit: 'м²', group: 'prep', surface:'floor' },
    { id: 'tray', name: 'Душевой поддон из плитки', price: 35000, unit: 'шт.', group: 'forms', from:true },
    { id: 'hatch', name: 'Скрытый люк под плитку', price: 4500, unit: 'шт.', group: 'forms' },
    { id: 'basin', name: 'Раковина из керамогранита', price: 45000, unit: 'шт.', group: 'forms', from:true },
    { id: 'cut', name: 'Прямая резка плитки', price: 450, unit: 'пог. м', group: 'edges' },
    { id: 'grout', name: 'Цементная затирка', price: 280, unit: 'м²', group: 'edges' },
    { id: 'joint', name: 'Эпоксидная затирка', price: 550, unit: 'м²', group: 'edges' },
    { id: 'mitre', name: 'Запил углов под 45°', price: 1200, unit: 'пог. м', group: 'edges' },
    { id: 'holes', name: 'Отверстия под выводы', price: 350, unit: 'шт.', group: 'edges' },
    { id: 'shelf', name: 'Полка из керамогранита', price: 2800, unit: 'шт.', group: 'forms' },
    { id: 'niche', name: 'Облицовка ниши', price: 4500, unit: 'шт.', group: 'forms' },
    { id: 'counter', name: 'Столешница из керамогранита', price: 10500, unit: 'пог. м', group: 'forms' },
    { id: 'apron', name: 'Кухонный фартук', price: 3500, unit: 'шт.', group: 'other', from:true },
    { id: 'facade', name: 'Облицовка фасада', price: 1500, unit: 'м²', group: 'other', separate:true },
    { id: 'paving', name: 'Тротуарная плитка', price: 1200, unit: 'м²', group: 'other', separate:true },
    { id: 'consult', name: 'Консультация', price: 1500, unit: 'усл.', group: 'other', from:true }
  ]
};
'use strict';
// A single calculation shared by the printed estimate and the on-screen budget.
function defaultAmount(item, data) {
  if(item.unit!=='м²' || item.separate || data.mode==='only') return 1;
  if(item.surface==='floor') {
    // When only a total area is known, the floor must be measured separately.
    return data.mode==='room' ? Math.round(data.length*data.width*100)/100 || 1 : 1;
  }
  return data.area;
}
function priceProject(data, rates) {
  function parse(value, limit, field, whole=false) {
    const s=String(value).trim().replace(',','.');
    const n=Number(s);
    if(!/^([0-9]+([.][0-9]{0,2})?|[.][0-9]{1,2})$/.test(s) || n<=0 || n>limit || (whole && !Number.isInteger(n))) {
      const message=whole?'Введите целое число от 1 до '+limit+'.':'Введите число от 0,01 до '+limit+'. Можно указать две цифры после запятой.';
      throw Object.assign(new Error(message),{field});
    }
    return n;
  }
  const sq=n=>Math.round((n+Number.EPSILON)*100)/100;
  const tile=data.mode==='only'?null:rates.tiles.find(t=>t.id===data.material);
  if(!tile && data.mode!=='only') throw new Error('Выберите плитку.');
  let length=0,width=0,height=0,wall=0,floor=0,area=0;
  if(data.mode==='room') {
    if(!data.walls && !data.floor) throw new Error('Выберите стены, пол или обе поверхности.');
    length=parse(data.length,100,'length');
    width=parse(data.width,100,'width');
    if(data.walls) {
      height=parse(data.height,20,'height');
      wall=sq(2*(length+width)*height-(data.door?1.6:0));
      if(wall<=0) throw new Error('Проверьте размеры стен и площадь дверного проёма.');
    }
    floor=data.floor?sq(length*width):0;
    area=sq(wall+floor);
  } else if(data.mode!=='only') {
    area=parse(data.area,10000,'area');
  }
  if(area<=0 && data.mode!=='only') throw new Error('Площадь слишком мала. Проверьте размеры в метрах.');
  const lines=[];
  function add(name,quantity,unit,price,from=false) {
    lines.push({name,quantity,unit,price,from,cost:Math.round(quantity*price)});
  }
  if(wall) add('Стены',wall,'м²',tile.price);
  if(floor) add('Пол',floor,'м²',tile.price);
  if(data.mode==='area') add('Укладка',area,'м²',tile.price);
  for(const item of rates.extras) {
    if(!Object.hasOwn(data.work,item.id)) continue;
    const value=data.work[item.id];
    const auto=item.unit==='м²' && value==='';
    const qty=auto?defaultAmount(item,{mode:data.mode,length,width,area}):
      parse(value,10000,'qty-'+item.id,!['м²','пог. м'].includes(item.unit));
    add(item.name,qty,item.unit,item.price,item.from);
  }
  return {length,width,height,wall,floor,area,lines,tile,from:lines.some(l=>l.from),total:lines.reduce((sum,line)=>sum+line.cost,0)};
}
if(typeof module!=='undefined') module.exports={priceProject,RATES};
