// Checks that files saved with a price stay hidden, keep their data and can't be bought.
import './dist/market.js'
import assert from 'node:assert/strict'
const {marketStore,listingFields}=globalThis.marketTools
const saved=[]
const rows=[
 {id:'paid',name:'Paid',group:'Mockups',artist:'a',seller:'maker',cents:1450,active:true,orders:['buyer']},
 {id:'free',name:'Free',group:'Graphics',artist:'a',seller:'maker',cents:0,active:true,orders:[]}
]
const store=marketStore(rows,next=>saved.push(next))
const see=actor=>store({actor,people:[],action:'browse'})
assert.deepEqual(see('visitor').map(x=>x.id),['free'])
assert.deepEqual(see('buyer').map(x=>x.id),['free'])
assert.deepEqual(see('maker').map(x=>[x.id,x.active]),[['paid',false],['free',true]])
assert(see('maker').every(x=>!('seller' in x)&&!('orders' in x)))
assert.throws(()=>store({actor:'visitor',people:[],action:'checkout',id:'paid'}),/Unknown action/)
assert.throws(()=>store({actor:'maker',people:[],action:'toggle',id:'paid'}),/Paid files are off/)
store({actor:'maker',people:[],action:'toggle',id:'free'})
assert.deepEqual(see('visitor'),[])
assert.deepEqual(saved.at(-1)[0],rows[0],'the price and old orders are kept')
const form=new Map(Object.entries({name:'A',description:'B',group:'Graphics',license:'Personal use',price:'5',consent:'on',
 original:{name:'a.png',size:9},preview:{type:'image/png',size:9}}))
assert.throws(()=>listingFields(form),/Paid files are off/)
form.delete('price')
assert.equal(listingFields(form).cents,0)
console.log('Files with a price stay hidden and nothing can be bought.')
