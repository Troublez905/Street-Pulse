# Street Pulse — Website Roadmap & Brand Strategy

> **The social network built for street art, graffiti artists, photographers, and urban culture.**
> *Note: Proposed milestones, scoring expansions, sponsorship pricing, and feature ideas below are planning concepts to guide ongoing development and incorporation into the live Street Pulse codebase.*

Street Pulse will be more than a place to upload graffiti pictures. It is a dedicated social platform where artists build their reputations, photographers document the streets, reviewers discover and critique artwork, and local businesses help support the urban art community.

By combining social networking, interactive street art maps, competitive leaderboards (**WallRanks**), sponsorships, rewards, and real-world events (**Release Nights**), Street Pulse builds a bridge between the digital community and the actual streets.

---

## 1. Branding & Identity

### Official Tagline & Brand Lockup
- **Primary Brand Name:** `STREET PULSE`
- **Sub-label:** `THE STREET ART SOCIAL NETWORK`
- **Primary Tagline:** `Where the Streets Come Alive.`
- **Action Pillars:** `Create. Capture. Connect. Represent.` / `Create. Capture. Connect. Compete.`
- **Community Motto:** `Every wall has a story. Every artist has a voice. Every city has a pulse.`

### Campaign Slogans

| Campaign / Surface | Tagline |
| --- | --- |
| Official Brand | Where the Streets Come Alive. |
| Community | Your Streets. Your Art. Your Culture. |
| Artists | Leave Your Mark. |
| Photographers | Capture the Culture. |
| Reviewers | Give the Streets a Voice. / Give Art a Voice. |
| WallRanks | Earn Your Rank. Own Your Legacy. |
| Street Art Map | Every Wall Has a Story. |
| Sponsorships | Support the Art. Fuel the Culture. |
| Release Nights | From the Wall to the Spotlight. |
| Advertising | The Streets Are Calling. |

### Official Color Palette

| Name | Hex | Role |
| --- | --- | --- |
| Pulse Pink | `#FF008C` | Primary neon accent, CTAs, Artist highlights |
| Electric Yellow | `#FFE600` | Crowns, Top 10 prizes, rank callouts |
| Street Red | `#FF303F` | Alerts, battle/mission energy, highlights |
| Graffiti Purple | `#942BFF` | Reviewer accents, review-like bonuses |
| Concrete Grey | `#85858F` | Secondary text, subtle dividers |
| Asphalt Black | `#101014` | Primary dark background & cards |
| Chalk White | `#F5F5F5` | High-contrast body copy & headings |

Visual direction: Maintain graffiti-style headings, spray-painted edges, concrete textures, neon lighting, urban skylines, crown graphics, and compatible character/street visuals (keeping 404 Kidz collaborations aligned cleanly where authorized), while using clean, readable body typography so the artwork remains the centerpiece.

---

## 2. WallRanks — Official Leaderboard System

**Tagline:** `Earn Your Rank. Own Your Legacy.`

WallRanks lets members switch between **Categories** (`Artists`, `Photographers`, `Reviewers`), **Cities** (`All Cities`, `Hamilton`, `Toronto`, `Niagara Falls`), and **Competition Periods** (`Weekly`, `Monthly`, `Yearly`). The Top 3 members receive podium cards, and Top 10 members receive ranked cards and sponsor reward eligibility.

- **Artists:** *Leave Your Mark.*
- **Photographers:** *Capture the Culture.*
- **Reviewers:** *Give Art a Voice.*

### Proposed Expanded WallRanks Activity Points

*(Proposed hybrid expansion alongside Bayesian quality scoring; subject to daily caps, moderation, and anti-cheating checks.)*

| Activity | Proposed Points |
| --- | --- |
| Approved original artwork submission | +20 |
| Approved photography submission | +15 |
| Verified new street art location | +15 |
| Qualifying review with written critique | +5 |
| Helpful like received on a review | +3 (currently +4 in v1 `leaderboard.ts`) |
| Correct artist attribution | +5 |
| Featured artwork | +25 |
| Winning an official competition | +50 |

### Proposed Artist & Photographer Quality Weights
- **Artwork / photography quality (Bayesian 1-5★ average):** 50%
- **Community engagement:** 25%
- **Original contributions:** 15%
- **Community participation:** 10%

Normalized vote-count adjustments prevent a single 5-star vote from outranking creators with dozens of strong community ratings.

### WallRanks Achievement Badges

| Badge | Criteria / Meaning |
| --- | --- |
| **Wall King** | Artist champion |
| **Street Lens** | Photography champion |
| **Culture Voice** | Reviewer champion |
| **Street Legend** | Yearly champion |
| **Wall Hunter** | Discover new locations |
| **Rising Star** | Emerging creator |
| **Top 10 Crew** | Leaderboard winner |
| **Wall Veteran** | Community milestone |
| **Release Night** | Featured live artist |
| **Sharp Eye** | Helpful reviewer |
| **City Champion** | Local rank winner |
| **Founding Member** | Early supporter |

Badges can appear beside usernames, on avatar frames, in user bios, on leaderboard cards, and in comment threads.

---

## 3. Street Pulse 12-Month Development Roadmap (63 Milestones)

*Illustrative target timeline assuming a small dev team; Phase 1-4 foundations are actively implemented in the v1 codebase and ready for iterative expansion.*

### Phase 1 — Foundation (Months 1-2)
- [ ] Set up Next.js, TypeScript, and Tailwind CSS
- [ ] Set up PostgreSQL and Prisma database
- [ ] Implement Google OAuth sign-in
- [ ] Build account onboarding and role selection
- [ ] Create Street Pulse design system
- [ ] Build desktop and mobile navigation
- [ ] Create administrator dashboard
- [ ] Configure image storage and security (cloud bucket R2 / S3)

### Phase 2 — Social Networking (Months 2-4)
- [ ] Artist, photographer, and reviewer profiles
- [ ] Artwork and photography uploads
- [ ] Personalized social news feed
- [ ] Following and follower system
- [ ] One-to-five-star rating system
- [ ] Written critiques and comments
- [ ] Helpful review likes
- [ ] Notifications, bookmarks, and search
- [ ] Reporting, blocking, and moderation

### Phase 3 — Street Art Discovery (Months 3-4)
- [ ] Google Maps integration (with live API key + clustering)
- [ ] Street art location submissions
- [ ] City and neighbourhood filters
- [ ] Interactive graffiti map markers
- [ ] Artist attribution and photography credit
- [ ] Multiple photos of the same physical wall
- [ ] Saved locations and mural collections
- [ ] Location privacy and safety controls

### Phase 4 — WallRanks (Months 4-5)
- [ ] Artist leaderboard
- [ ] Photographer leaderboard
- [ ] Reviewer leaderboard
- [ ] Weekly, monthly, and yearly rankings
- [ ] City-specific and all-city rankings
- [ ] Top 3 podium and Top 10 cards
- [ ] Achievement badges and profile frames
- [ ] Anti-cheating and scoring validation
- [ ] Historical leaderboard snapshots

### Phase 5 — Public Beta (Months 5-6)
- [ ] Launch initial three city communities (Hamilton, Toronto, Niagara Falls)
- [ ] Recruit founding artists and photographers
- [ ] Launch local community pages
- [ ] Collect member feedback
- [ ] Test mobile usability and accessibility
- [ ] Establish community ambassadors
- [ ] Launch welcome and newsletter campaigns

### Phase 6 — Sponsorships & Rewards (Months 6-8)
- [ ] Business and sponsor accounts
- [ ] Sponsored advertising placements
- [ ] Sponsor directory and map locations
- [ ] Leaderboard prize sponsorship
- [ ] Contest creation and management
- [ ] Digital prize vouchers
- [ ] Sponsor analytics and reporting
- [ ] Prize eligibility and claim system

### Phase 7 — Release Nights (Months 8-10)
- [ ] Monthly top-three artist showcases
- [ ] Approved sponsor wall locations
- [ ] Event listings and RSVP system
- [ ] Event ticketing and capacity controls
- [ ] Door prize and giveaway management
- [ ] Live photography and event galleries
- [ ] Release Night achievement badges

### Phase 8 — Expansion (Months 10-12+)
- [ ] Add more Canadian cities
- [ ] Introduce city-versus-city competitions
- [ ] Launch artist commissions marketplace
- [ ] Build progressive web app (PWA) experience
- [ ] Introduce artist crews and collaboration tools
- [ ] Expand sponsor partnerships
- [ ] Evaluate dedicated mobile applications

---

## 4. Target Website Navigation Architecture

| Section | Purpose |
| --- | --- |
| **Home** | Personalized news feed |
| **Explore** | Discover trending artwork |
| **The Walls** | Street art gallery |
| **Street Shots** | Photography gallery |
| **Street Map** | Interactive graffiti locations |
| **WallRanks** | Competitive leaderboards |
| **The Crews** | Groups and artist communities |
| **Artists** | Artist directory and portfolios |
| **Photographers** | Photographer directory |
| **Reviewers** | Community critics and reviews |
| **Release Nights** | Live artist showcases |
| **Events** | Festivals, competitions, and meetups |
| **Sponsors** | Local supporting businesses |
| **Rewards** | Prizes and achievements |
| **Messages** | Private conversations |
| **My Profile** | Personal portfolio and account |

**Mobile Bottom Bar Priority:** Keep `Home`, `Explore`, `Create`, `Map`, and `WallRanks` in a permanent mobile bottom navigation bar, with secondary sections inside the drawer menu.

---

## 5. Launch Cities & Expansion Plan

### Starter Cities
1. **Hamilton — Industrial Art Culture:** Founding community hub, local mural projects, community partnerships, and Release Night showcases.
2. **Toronto — The Urban Art Hub:** Large creator base, photographers, streetwear brands, and art supply sponsors.
3. **Niagara Falls — Street Art Discovery:** Connecting local street art with tourism, photography, walking tours, and supporting businesses.

Each city gets its own landing view, local feed, map, WallRanks leaderboard, sponsors, events, and community ambassadors.

### Future Expansion Targets
Burlington, St. Catharines, Mississauga, Brampton, London, Ottawa, Montreal, and international hubs.

---

## 6. Feature Expansion Backlog (30 Ideas)

| Feature Name | Description |
| --- | --- |
| **Wall Battles** | Themed artwork competitions with community voting. |
| **Street Missions** | Weekly photography and art discovery challenges. |
| **Wall Hunters** | Reward members for discovering undocumented murals. |
| **The Blackbook** | Personal digital sketchbooks and artwork concepts. |
| **Crew Wars** | Competitive rankings between artist crews. |
| **City Clash** | Hamilton vs. Toronto vs. Niagara Falls competitions. |
| **Wall History** | Photographic timeline showing how a wall changes over time. |
| **Lost Walls** | Archive artwork that has been removed or buffed. |
| **Wall Trails** | Curated walking tours of street art locations. |
| **Before the Paint** | Showcase sketches alongside finished pieces. |
| **Behind the Wall** | Artist interviews and stories behind artwork. |
| **Street Reels** | Short videos and painting time-lapses. |
| **Fresh Paint** | Feed dedicated to newly uploaded artwork. |
| **Hidden Gems** | Underappreciated pieces selected for exposure. |
| **Street Legends** | Permanent hall of fame for past champions. |
| **Open Walls** | Directory of permission-based painting locations. |
| **Crew Finder** | Connect artists seeking collaborators. |
| **Artist for Hire** | Commission artists for business murals. |
| **Photo of the Week** | Featured photography selected by the community. |
| **Mystery Wall** | Guess-the-location photography challenges using safe public sites. |
| **Pulse Passport** | Collect digital stamps from verified public mural visits. |
| **Street Pulse Radio** | Curated music playlists and artist interviews. |
| **Supply Drops** | Sponsor-funded art supply giveaways. |
| **Street Stories** | Temporary photo and video updates. |
| **Artist Trading Cards** | Collectible digital cards featuring artists and their achievements. |
| **The Street Store** | Prints, merchandise, and artist-designed clothing. |
| **Street Pulse Magazine** | Digital magazine featuring monthly winners and artwork. |
| **Wall Watch** | Follow individual walls and receive updates when new images are posted. |
| **Pulse Recap** | Personalized yearly summary of artwork, reviews, and achievements. |
| **404 Kidz Missions** | Branded mascot-led challenges, tutorials, and community events (when authorized). |

---

## 7. Release Nights — Live Artist Showcases

**Tagline:** `From the Wall to the Spotlight.`

Each month, the 3 highest-ranked eligible artists paint approved walls provided by local businesses or sponsors:
1. **The Reveal:** Three new pieces unveiled to the public.
2. **Meet the Artists:** Community members interact with featured creators.
3. **Street Shots:** Photographers document the event.
4. **Supply Drops:** Sponsored art supplies and merchandise giveaways.
5. **People's Choice:** Attendees vote for their favourite piece.
6. **Champion Ceremony:** Monthly WallRanks awards.
7. **Live Entertainment:** DJs, music, food vendors, and local businesses.

Every event is archived on Street Pulse with a permanent event gallery, linked artist profiles, sponsor recognition, and photos tied to the physical wall spot.

---

## 8. Sponsorship & Advertising Program

**Tagline:** `Support the Art. Fuel the Culture.`

Target sponsor categories: graffiti supply stores, clothing companies, skate shops, photography stores, camera brands, printing companies, restaurants, local businesses, music venues, and tattoo studios.

### Proposed Sponsorship Tiers (Illustrative CAD Pricing)

| Tier | Illustrative Price | Included Benefits |
| --- | --- | --- |
| **Community Sponsor** | $99 CAD / month | Business directory listing, sponsor profile, local city exposure |
| **Street Supporter** | $249 CAD / month | Homepage advertising, featured business listing, sponsored giveaways |
| **Wall Champion** | $499 CAD / month | WallRanks sponsorship, leaderboard prize branding, newsletter promotion |
| **City Takeover** | $999+ CAD / month | Release Night partnership, premium city advertising, featured event promotion |

- **In-Kind Sponsorships:** Sponsors can also contribute spray paint, markers, sketchbooks, cameras, clothing, gift cards, and paid mural commissions.
- **Editorial Integrity Rule:** Paid sponsorships never influence organic WallRanks scores or determine competition winners.

---

## 9. Marketing & Email Campaigns

| Campaign | Subject / Headline |
| --- | --- |
| Welcome email | Welcome to the Streets. |
| Website launch | The Streets Are Calling. |
| Weekly newsletter | This Week on the Walls. |
| Monthly rankings | The Streets Have Spoken. |
| Winner announcement | Crowned by the Culture. |
| Artist recruitment | Your Art Deserves a Wall. |
| Photographer recruitment | Capture What the Streets Are Saying. |
| Reviewer recruitment | Your Opinion. Your Streets. |
| Release Night invitation | From the Wall to the Spotlight. |
| Sponsor recruitment | Put Your Brand Behind the Art. |
| Inactive user email | The Streets Miss You. |
| New city announcement | A New City. A New Pulse. |

---

## 10. Technical Architecture Notes & Future Models

- **Core Stack:** Next.js (App Router), TypeScript, Tailwind CSS, NextAuth Google OAuth, PostgreSQL + Prisma, Google Maps JS API, Sharp -> Cloud Object Storage (R2 / S3 / Vercel Blob), Email service for marketing & notifications.
- **Planned Schema Additions (Phase 2+):** `Notification`, `Crew`, `CrewMembership`, `Achievement`, `UserAchievement`, `Contest`, `ContestEntry`, `SavedLocation`, `PrizeClaim`, `LeaderboardSnapshot`, and historical wall photo timelines.
- **Role vs. Permission Separation:** Separate `isAdmin` / moderator permissions from creative roles (`ARTIST`, `PHOTOGRAPHER`, `REVIEWER`) so site curators can still maintain a full Artist or Photographer portfolio.

---

## 11. Community Protection & Fair Competition

- Original artwork attribution & copyright reporting
- Permission-based painting events & clear wall type classification
- Removal of private EXIF/GPS metadata on upload & intersection-only privacy options
- Anti-self-rating, anti-self-liking, daily caps, and spam detection for fair WallRanks contests
- Canadian privacy compliance, clear `"Sponsored"` ad labeling, and keeping private legal names / Google emails hidden behind public artist handles

---

## 12. Core 5 Product Priorities

1. **CREATE:** Artists upload and showcase their work.
2. **CAPTURE:** Photographers document street art and its history.
3. **CONNECT:** Members follow, rate, comment, and critique.
4. **DISCOVER:** Explore actual artwork through city maps.
5. **COMPETE:** Earn recognition, prizes, and status through WallRanks.

---

### Asset & Graphics Status Note
- Current brand assets live in `public/brand/` (`banner-nights.png`, `hero-neon-alley.png`, `hero-urban-vibes.png`).
- Next brand graphics to produce or swap in when ready:
  - Standalone **Street Pulse** logo lockup with the `Where the Streets Come Alive.` tagline underneath
  - Dedicated **WallRanks** header graphics for **Artists** (*Leave Your Mark.*), **Photographers** (*Capture the Culture.*), and **Reviewers** (*Give Art a Voice.*)
  - Achievement badge icons (12 WallRanks badges)
