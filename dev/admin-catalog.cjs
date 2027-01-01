// A szerkesztő a játék valódi kincs- és tanuláslistáját kapja meg, a játék kódja nélkül.
const fs=require('node:fs'),path=require('node:path');
module.exports=function adminCatalog(){
 const src=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
 const {shop,kinds,hobbies}=Function('const FOODS='+src('foods.json')+';\n'+src('rules.js')+';return {shop,kinds,hobbies}')();
 return {
  kinds:[...kinds],
  treasures:shop.map(({id,group,name,price,retired})=>({id,name,group,price,...(retired?{retired:true}:{})})),
  activities:Object.values(hobbies).map(({id,name,need,tip,now,retired})=>({id,name,days:need/3,now,tip,...(retired?{retired:true}:{})}))
 }
};
