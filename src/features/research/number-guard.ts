/** Rejects model text that contains numbers which are not in the evidence it was given. */
const BENIGN=new Set([0,1,2,3,4,5,6,7,8,9,10,12,14,20,26,30,34,50,60,90,100,200,252,365]);
export function extractNumbers(text:string):{value:number;decimals:number}[]{
  const out:{value:number;decimals:number}[]=[];
  for(const m of text.matchAll(/\d+(?:[.,]\d+)?/g)){
    const raw=m[0].replace(',','.');const dot=raw.indexOf('.');
    out.push({value:Number(raw),decimals:dot<0?0:raw.length-dot-1});
  }
  return out;
}
function supported(n:{value:number;decimals:number},allowed:number[]):boolean{
  if(n.decimals===0&&BENIGN.has(n.value))return true;
  if(n.decimals===0&&n.value>=1990&&n.value<=2100)return true;          // years
  const step=0.51*10**-n.decimals;
  return allowed.some(a=>{const x=Math.abs(a);return Math.abs(x-n.value)<=step||Math.abs(x-n.value)<=0.015*x;});
}
export function unsupportedNumbers(text:string,allowed:number[]):number[]{
  return extractNumbers(text).filter(n=>!supported(n,allowed)).map(n=>n.value);
}
