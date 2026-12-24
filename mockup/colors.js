// The ready-made garment colors. A finish is only suggested where the name asks for one.
export const garmentColors=[
 ['Jet Black','#1b1b1d'],['Washed Black','#3a3a3d','vintage'],['Charcoal','#4b4d52'],['Heather Grey','#a9abb0','heather'],['Off White','#efece4'],['Pure White','#f7f7f8'],['Sand','#d3c1a1'],['Cream','#eee3c8'],['Olive','#5b5d3e'],
 ['Forest Green','#20402f'],['Navy','#1c2740'],['Royal Blue','#2348b8'],['Burgundy','#5f1a28'],['Chocolate Brown','#4a3026'],['Faded Red','#b04a42','faded'],['Dusty Pink','#d3a5a5'],['Lavender','#b9aed8']
]
export const inkColors=[['#f5f5f7','White'],['#1d1d1f','Black'],['#007aff','STAK Blue'],['#d8352a','Red'],['#f2711c','Orange'],['#f5c518','Yellow'],['#2f8f4e','Green'],['#6f42c1','Purple'],['#eee3c8','Cream']]
export const nameOf=hex=>garmentColors.find(c=>c[1]===hex)?.[0]||hex.toUpperCase()
