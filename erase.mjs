// Deletes everything one person made on STAK. Their login goes last, in accounts.mjs.
// A new place that keeps something about people has to be cleared here too. delete-qa.mjs searches all of data for what is left.
import {allDesigns,removeDesign} from './designs.mjs'
import {allListings,removeListing} from './market.mjs'
import {lookup,removeProfile} from './studio.mjs'
import {removeTheme} from './themes.mjs'
import {forgetRatings} from './ratings.mjs'
import {erasePerson} from './social.mjs'
import {tidy} from './brief-files.mjs'
import {eraseMockups} from './mockups.mjs'
import {eraseReviews} from './reviews.mjs'
import {closeReports,forgetReporter} from './moderation.mjs'

export function eraseOwner(owner){
 const designs=allDesigns().filter(d=>d.owner===owner),assets=allListings().filter(x=>x.seller===owner)
 const artist=lookup(owner)?.artist||designs[0]?.artist
 for(const d of designs)removeDesign(d)
 for(const x of assets)removeListing(x.id)
 forgetRatings(owner,[...designs.map(d=>'design/'+d.id),...assets.map(x=>'asset/'+x.id)])
 removeTheme(owner)
 eraseMockups(owner)
 eraseReviews(owner)
 erasePerson(owner,artist)
 // Pictures of the briefs that just went.
 tidy()
 if(artist)closeReports('profile',artist)
 forgetReporter(owner)
 removeProfile(owner,artist)
}
