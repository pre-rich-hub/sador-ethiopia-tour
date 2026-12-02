import type { Testimonial } from './testimonials'
import { site } from './site'

/**
 * Sador on Google (Google Maps profile, checked 2 December 2026: rated 5.0, every review below 5 stars).
 * Reviews transcribed from the profile, newest first; only "Safor" and "Sissay" corrected.
 * Google shows no reviewer country, so `trip` (taken from what each review describes) is the only subtitle.
 * Google shows the total review count only to signed-in users: set `reviewCount` when known
 * and the summary switches from "Rated 5.0 on Google" to "Based on N Google reviews".
 */
export const google: { url: string; rating: number; reviewCount: number | null; reviews: Testimonial[] } = {
  url: site.googleReviews,
  rating: 5,
  reviewCount: null,
  reviews: [
    {
      name: 'Mike Krabbendam',
      lang: 'en',
      trip: 'Birth family reunion',
      quote:
        'UNBEATABLE SERVICE!!! WAY BETTER than any tour company! Sisay was our personal assistant and guide, catering to our every need and desire at all times throughout our trip!! By supporting Sador, you are also supporting Family connections. Sisay (the owner) guided us during our process of adoption 17 years ago. Shortly after, we hired Sisay to find our son’s birth mother who he found in Germany, so that when my son was a bit older we were able to fly to Germany to meet her in person, which was a life changing experience. And now, I flew with my son to Ethiopia so he has now met his extended birth family. We are so blessed to have had the help of Sisay who has been instrumental in uniting our diverse and large family. Sisay was there to solve every single challenge that we faced: translating, credit card issues, phone/data plans, itinerary changes, waking up in the middle of the night to pick us up from the airport after missing our flight home, calling the airport on our behalf to sort out luggage problems… the list goes on, and what could have been a very bumpy trip was made smooth because of Sisay. We are so blessed to have Sisay in our lives. With Sisay as your guide, you will be treated better than a customer, and better than a friend, because he will treat you like you are family. THANK YOU SISAY!!',
    },
    {
      name: 'Marin D',
      lang: 'en',
      trip: 'Family heritage trip',
      quote:
        'Sisay planned our family heritage trip for 8 of us. He did not miss a detail, and everything he planned was 10/10!! I gave him a list of things we wanted to do/see in Ethiopia, and he came up with the itinerary. Included in his cost was transportation, hotel and entrance fees. We were only responsible for lunch/dinner and in-country flights. He was with us the whole time, and it made us all feel at ease, knowing every detail was taken care of! Sisay is kind and thoughtful, and willing to flex when adjustments in the schedule needed to happen. He has amazing connections, and arranged tours with the best guides in each area we visited! He is also able to do birth family searches prior to travel, which is such a bonus. He has found over 200 birth families! We hope to travel with Sisay again, and would HIGHLY recommend him to anyone considering doing a heritage trip.',
    },
    {
      name: 'Eli Emming',
      lang: 'en',
      trip: 'Family trip',
      quote:
        'Sisay guided us through one of the most incredible and meaningful trips I have ever been on. We got to interact with so many great people, see such cool things, and learn so much about Ethiopia from Sisay and the other guides he connected us with. I would very much like to go back one day and would highly recommend to anyone that they take their next family trip in Ethiopia with Sador Ethiopia Tours.',
    },
    {
      name: 'Brett Dolenc',
      lang: 'en',
      trip: 'Ethiopia tour',
      quote: 'We absolutely loved visiting Ethiopia with Sador Tours!! We had a 10/10 experience.',
    },
    {
      name: 'Gisela L',
      lang: 'en',
      trip: 'Addis, Awash & Harar',
      quote:
        'Sisay customized a wonderful tour for us thru eastern part of Ethiopia: from Addis to the Awash NP with waterfalls, fauna and hot spring lodge to the UNESCO city of Harar - a living museum and city of peace. He is a very experienced tour operator and we were introduced to Ethiopian rural live as well as to the modern capital of Addis. He gave us unique insights into the way people live in Ethiopia. For sure, we will come back for traveling to other parts of Ethiopia with Sisay.',
    },
    {
      name: 'Hiwot Gandia Cuenca',
      lang: 'en',
      trip: 'Family reunion trip',
      quote:
        'Sisay of Sador Ethiopia Tours organized and accompanied my parents and me on a truly unforgettable trip to Ethiopia this August. The purpose of my journey was very special: to reunite with my biological family after 15 years, and I cannot imagine having done it without his support and guidance. From the very beginning, everything was perfectly arranged: the routes, the sites we visited, the explanations he gave us, and the way he introduced us to Ethiopian culture. Thanks to him and to Gold, our driver, we always felt safe, cared for, and warmly accompanied. Both of them were incredibly attentive and kind, making sure that we enjoyed every single moment. The food, the accommodations, and the breathtaking views were all wonderful, but what truly made the difference was Sisay’s kindness and dedication. He is not only knowledgeable and professional but also deeply caring. He took the time to understand what this trip meant for me and made every effort to make it even more meaningful. This journey allowed me not only to reconnect with my family but also to discover the beauty, hospitality, and rich culture of Ethiopia in an authentic and profound way. It is an experience I will never forget, and I wholeheartedly recommend Sisay and Sador Ethiopia Tours to anyone who wishes to discover the true essence of Ethiopia.',
    },
    {
      name: 'Sue Samuels',
      lang: 'en',
      trip: 'Birth family trip',
      quote:
        'Sisay of Sador Ethiopian Tours planned, organized, and accompanied my 15-year-old son and me on an amazing trip to Ethiopia this summer. He helped find and arrange meetings between us and my son’s birth family as well as tour the country. Every single thing about the trip was just right. He made it so easy for me to just sit back and enjoy the entire experience. Our accommodations were terrific, restaurants and meals great, and the sites we saw were all beautiful and memorable in some way. Sisay is competent, knowledgeable, kind, friendly, easy to talk to, and he makes extra efforts to make sure that others are getting the experience they want. Experiencing the Ethiopian culture was easy and exciting with Sisay’s expertise!',
    },
    {
      name: 'Gail Backus',
      lang: 'en',
      trip: 'Family heritage trip',
      quote:
        'Working with Sisay of Sador Ethiopia Tours was perfect. He and the team he has in place took great care of us and showed us so much. Sisay arranged all our sight seeing and daily adventures. He acted as our guide as well as hired guides for different locations. We definitely learned so much more on this trip. He is also very flexible working to alter plans with short notice. The best part was finding additional information about our child’s story. He tracked down people fit information that we haven’t heard before. We highly recommend using Sisay and his teams. Their kindness and patience was above what we had hoped for.',
    },
  ],
}
