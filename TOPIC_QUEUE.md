# Topic queue

The daily run takes topics from this table. Rules:

- **Focus: coloring pages and games.** Of the 2 printables each day, at least 1, and usually both, should be Coloring Pages or Activities (mazes, dot to dot, color by number, word search, bingo, spot the difference). Charts, routines and For Parents pages are at most 1 a day.
- **Engaging first:** every Coloring Page and Activity must give kids something fun to color, something to do or play with the sheet, and a harder mode or second version (rule in `CLAUDE.md`). Treat each row's value add as a starting idea and make it more creative when you build it. New rows must describe the play idea, not just the sheet.
- Pick `todo` rows from the top, but **season first**: a row with an occasion whose date (see `OCCASIONS` in `src/lib/site.ts`) is 3 to 45 days away beats an evergreen row. Skip rows whose occasion has already passed this year and move them to the bottom for next year.
- Run `python3 scripts/dupes.py "<topic>"` before writing. If it says LIKELY DUPLICATE, mark the row `skip` and take the next.
- After publishing, change `todo` to `done YYYY-MM-DD`. When fewer than 30 `todo` rows remain, research and append 30 new ones (real search demand, no protected characters).

| # | Status | Slug | Category | Occasion | Target keyword | Value add |
|---|---|---|---|---|---|---|
| 1 | done 2026-11-16 | thankful-turkey | Holiday Printables | thanksgiving | thankful turkey printable | Name on the sheet, writing or pattern feathers, gratitude round plan |
| 2 | done 2026-11-16 | thanksgiving-kids-table-placemat | Activities | thanksgiving | thanksgiving placemat printable | Four activities in boxes, kids' table setup plan by age |
| 3 | done 2026-11-16 | weekly-chore-chart | Chore and Reward Charts | | weekly chore chart for kids | Editable chores and reward printed on the sheet, starter chores by age |
| 4 | done 2026-11-16 | reward-sticker-chart | Chore and Reward Charts | | reward sticker chart printable | 20 star path, editable goal and prize, pace table |
| 5 | done 2026-11-16 | morning-routine-chart | Daily Routines | | morning routine chart for kids | Picture steps with editable text, Monday to Friday circles |
| 6 | done 2026-11-16 | bedtime-routine-chart | Daily Routines | | bedtime routine chart for kids | AAP Brush, Book, Bed order, every night circles |
| 7 | done 2026-11-16 | christmas-countdown-calendar | Holiday Printables | christmas | christmas countdown printable for kids | One ornament a day, activity idea table for 25 boxes |
| 8 | done 2026-11-16 | christmas-tree-coloring-page | Coloring Pages | christmas | christmas tree coloring page | Twelve fillable ornaments, counting game, group theme game |
| 9 | done 2026-11-16 | snowman-coloring-page | Coloring Pages | winter | snowman coloring page | Six-armed snowflake science moment with NOAA link |
| 10 | done 2026-11-16 | dinosaur-coloring-page | Coloring Pages | | dinosaur coloring page | Sauropod size facts from museums, story prompts |
| 11 | skip | thanksgiving-bingo | Activities | thanksgiving | thanksgiving bingo printable | Four different cards so a family can play together, call list sheet |
| 12 | done 2026-11-16 | pumpkin-pie-coloring-page | Coloring Pages | thanksgiving | pumpkin pie coloring page | Pie slices as separate shapes for fraction talk with kids |
| 13 | done 2026-11-16 | gingerbread-house-coloring-page | Coloring Pages | christmas | gingerbread house coloring page | Many small candy shapes for tap to fill, design your own roof |
| 14 | skip | christmas-ornament-coloring-pages | Coloring Pages | christmas | christmas ornament coloring pages | Six ornaments to color, cut and hang, with hole punch marks |
| 15 | done 2026-11-16 | reindeer-coloring-page | Coloring Pages | christmas | reindeer coloring page | Original friendly reindeer (no named characters), antler counting |
| 16 | skip | christmas-bingo | Activities | christmas | christmas bingo printable | Four cards plus caller sheet, picture squares for pre-readers |
| 17 | done 2026-11-17 | winter-scavenger-hunt | Activities | winter | winter scavenger hunt printable | Indoor and outdoor versions, picture checklist |
| 18 | done 2026-11-18 | hot-cocoa-coloring-page | Coloring Pages | winter | hot cocoa coloring page | Marshmallow shapes to fill, winter vocabulary words |
| 19 | done 2026-11-18 | mitten-matching-game | Activities | winter | mitten matching printable | Pattern matching for preschoolers, cut and play |
| 20 | done 2026-11-18 | snowflake-coloring-pages | Coloring Pages | winter | snowflake coloring pages | Six-sided designs with NOAA facts, draw-your-own template |
| 21 | done 2026-11-19 | penguin-coloring-page | Coloring Pages | winter | penguin coloring page | Facts from an official zoo or NOAA source, simple shapes |
| 22 | done 2026-11-20 | all-about-me-new-year | Activities | new-year | all about me printable | Time capsule page with height, favorites, drawing box |
| 23 | done 2026-11-20 | kindness-challenge-calendar | Activities |  | kindness challenge for kids | 30 days of small kind acts, color one a day |
| 24 | done 2026-11-21 | 100th-day-of-school-printable | Activities |  | 100th day of school printable | Count to 100 chart, I can do 100 things page |
| 24a | done 2026-12-08 | christmas-memory-matching-game | Activities | christmas | printable memory matching game | PRIORITY (Search Console 2026-12-08: "matching games printable" and "memory game printable" get impressions but we rank 55 to 85). Cut-out picture cards to color (24 cards, 12 pairs), easy and hard sets, rules by age, links to the online memory match game |
| 25 | todo | valentines-coloring-page | Coloring Pages | valentines-day | valentines day coloring page | Hearts and animals, write a kind message |
| 26 | todo | valentines-bingo | Activities | valentines-day | valentines bingo printable | Four cards plus caller sheet for class parties |
| 27 | todo | heart-pattern-coloring-page | Coloring Pages | valentines-day | heart coloring page | Pattern practice, symmetry talk |
| 28 | todo | st-patricks-day-coloring-page | Coloring Pages | st-patricks-day | st patricks day coloring page | Shamrocks and rainbow, original art |
| 29 | done 2026-11-21 | rainbow-coloring-page | Coloring Pages |  | rainbow coloring page | Color order lesson using NOAA rainbow facts |
| 30 | skip | spring-scavenger-hunt | Activities |  | spring scavenger hunt printable | Nature checklist with pictures |
| 31 | done 2026-11-22 | butterfly-coloring-page | Coloring Pages |  | butterfly coloring page | Symmetry activity, life cycle facts from an official source |
| 32 | todo | easter-egg-coloring-page | Coloring Pages | easter | easter egg coloring page | Six patterned eggs as fillable shapes |
| 33 | todo | bunny-coloring-page | Coloring Pages | easter | bunny coloring page | Original bunny with spring flowers |
| 34 | todo | easter-bingo | Activities | easter | easter bingo printable | Four cards plus caller sheet |
| 35 | todo | earth-day-coloring-page | Coloring Pages | earth-day | earth day coloring page | Planet and recycling icons with EPA tips |
| 36 | todo | recycling-sorting-game | Activities | earth-day | recycling sorting game printable | Cut and sort cards using EPA recycling basics |
| 37 | done 2026-11-29 | garden-planting-chart-for-kids | Activities |  | kids garden chart printable | Built as a bean sprout race: two named beans in window bags, day boxes for crack, root, shoot, leaves; plant maze challenge version |
| 38 | done 2026-11-29 | flower-coloring-page | Coloring Pages |  | flower coloring page | Flower parts labels for early science |
| 39 | todo | end-of-school-year-memory-page | Activities |  | end of school year memory book | One page memory sheet with editable grade |
| 40 | done 2026-11-24 | ocean-animals-coloring-page | Coloring Pages |  | ocean coloring page | Fish, turtle and whale with NOAA ocean facts |
| 41 | done 2026-11-29 | camping-coloring-page | Coloring Pages |  | camping coloring page | Tent and campfire scene with safety tips link |
| 42 | todo | fourth-of-july-coloring-page | Coloring Pages |  | fourth of july coloring page | Fireworks and flag shapes, safety note |
| 43 | done 2026-11-25 | road-trip-bingo | Activities |  | road trip bingo printable | Four cards with car window sights |
| 44 | todo | back-to-school-all-about-me | Activities | back-to-school | all about me back to school | Editable grade and name, favorites boxes |
| 45 | done 2026-11-25 | apple-coloring-page | Coloring Pages |  | apple coloring page | Apple parts and counting seeds |
| 46 | todo | fall-leaves-coloring-page | Coloring Pages |  | fall leaves coloring page | Leaf shapes by tree type with USDA Forest Service facts |
| 47 | skip | fall-scavenger-hunt | Activities |  | fall scavenger hunt printable | Nature checklist with pictures |
| 48 | todo | halloween-coloring-page | Coloring Pages | halloween | halloween coloring page | Friendly ghosts and cats, not scary |
| 49 | todo | halloween-bingo | Activities | halloween | halloween bingo printable | Four cards plus caller sheet |
| 50 | skip | farm-animals-coloring-page | Coloring Pages |  | farm animals coloring page | Animal sounds matching game |
| 51 | skip | jungle-animals-coloring-page | Coloring Pages |  | jungle animals coloring page | Habitat facts from an official zoo source |
| 52 | done 2026-11-24 | robot-coloring-page | Coloring Pages |  | robot coloring page | Design your own robot parts for STEM talk |
| 53 | done 2026-11-23 | space-coloring-page | Coloring Pages |  | space coloring page | Planets in order with NASA facts |
| 54 | done 2026-11-24 | truck-coloring-page | Coloring Pages |  | truck coloring page | Construction vehicles, what each one does |
| 55 | todo | alphabet-tracing-practice | Activities |  | alphabet tracing printable | Upper and lower case with picture for each letter |
| 56 | done 2026-11-25 | number-tracing-1-to-10 | Activities |  | number tracing printable | Count and color objects for each number |
| 57 | done 2026-11-25 | shapes-coloring-page | Coloring Pages |  | shapes coloring page | Shape names and sides to count |
| 58 | done 2026-11-29 | birthday-coloring-page | Coloring Pages |  | birthday coloring page | Editable name and age on a cake to color |
| 59 | done 2026-11-17 | turkey-color-by-number | Activities | thanksgiving | turkey color by number | Numbered shapes that work with tap to fill online, color key on the sheet |
| 60 | done 2026-11-17 | thanksgiving-word-search | Activities | thanksgiving | thanksgiving word search printable | Big letters, circle words online with the pen, answer key version |
| 61 | skip | christmas-maze | Activities | christmas | christmas maze printable | Easy and hard versions on one page, solve online with the pen |
| 62 | done 2026-11-24 | christmas-color-by-number | Activities | christmas | christmas color by number | Numbered shapes for tap to fill, color key on the sheet |
| 63 | skip | christmas-word-search | Activities | christmas | christmas word search printable | Easy and hard grids as versions, answer key version |
| 64 | skip | christmas-dot-to-dot | Activities | christmas | christmas dot to dot printable | Numbered dots 1 to 30, connect online with the pen, then color |
| 65 | done 2026-11-19 | winter-spot-the-difference | Activities | winter | spot the difference printable for kids | Two pictures, circle the differences with the pen, answer key version |
| 66 | skip | snowman-dot-to-dot | Activities | winter | snowman dot to dot | Count to 20 and connect, then color the snowman |
| 67 | skip | dinosaur-maze | Activities |  | dinosaur maze printable | Help the dinosaur find its egg, easy and hard versions |
| 68 | skip | animal-dot-to-dot | Activities |  | animal dot to dot printable | Three animals from 1 to 25, color after connecting |
| 69 | skip | animal-color-by-number | Activities |  | color by number for kids | Numbered shapes for tap to fill, simple 6 color key |
| 70 | done 2026-11-22 | dots-and-boxes-game | Activities |  | dots and boxes printable | Classic two player game, play online with the pen, rules by age |
| 71 | done 2026-11-23 | tic-tac-toe-boards | Activities |  | tic tac toe printable | Redesigned 2026-11-24: Penguins vs Snowmen and Bees vs Ladybugs board with cut-out team pieces, slide mode |
| 72 | skip | ocean-maze | Activities |  | ocean maze printable | Help the turtle reach the sea, easy and hard versions |
| 73 | skip | space-dot-to-dot | Activities |  | space dot to dot printable | Rocket and planet dot to dots with NASA facts |
| 74 | done 2026-11-19 | gratitude-jar-cards | Holiday Printables | thanksgiving | gratitude jar printable | Editable prompt cards, cut lines, how to run a family gratitude jar |
| 75 | done 2026-11-20 | christmas-wish-list-for-kids | Holiday Printables | christmas | christmas wish list printable | Editable name, picture boxes for pre-writers, one gift for someone else line |
| 76 | done 2026-11-21 | christmas-thank-you-notes-for-kids | Holiday Printables | christmas | kids thank you notes printable | Fill in the blank notes with editable name, drawing box |
| 77 | skip | new-year-goals-for-kids | Holiday Printables | new-year | new year goals for kids printable | Editable goal boxes, picture prompts, check-in dates |
| 78 | done 2026-11-22 | new-years-eve-countdown-bags | Holiday Printables | new-year | new years eve countdown for kids | Hourly activity labels for an early kid countdown |
| 79 | todo | valentines-cards-for-kids | Holiday Printables | valentines-day | printable valentines for kids | Classroom cards with editable To and From, no candy needed |
| 80 | todo | easter-egg-hunt-clues | Holiday Printables | easter | easter egg hunt clues printable | Rhyming clue cards for indoor and outdoor hunts |
| 81 | todo | mothers-day-card-to-color | Holiday Printables | mothers-day | mothers day card printable | Fold-in-half card with editable name and message |
| 82 | todo | all-about-my-mom | Holiday Printables | mothers-day | all about my mom printable | Fill in the blank page with drawing box |
| 83 | todo | fathers-day-card-to-color | Holiday Printables | fathers-day | fathers day card printable | Fold card with editable name and message |
| 84 | todo | all-about-my-dad | Holiday Printables | fathers-day | all about my dad printable | Fill in the blank page with drawing box |
| 85 | todo | first-day-of-school-sign | Holiday Printables | back-to-school | first day of school sign printable | Editable grade, name and year for photos |
| 86 | todo | halloween-pumpkin-carving-stencil | Holiday Printables | halloween | pumpkin stencil printable | Not-scary stencils sized for real pumpkins |
| 87 | todo | potty-training-chart | Chore and Reward Charts |  | potty training chart printable | Picture steps, sticker spaces, link to AAP guidance |
| 88 | todo | screen-time-chart-for-kids | Chore and Reward Charts |  | screen time chart for kids | Earn and track screen time, editable rules, AAP media plan link |
| 89 | todo | homework-routine-chart | Daily Routines |  | homework routine chart | After school steps, editable times, focus tips |
| 90 | todo | after-school-routine-chart | Daily Routines |  | after school routine chart | Snack, unpack, homework, play steps with pictures |
| 91 | todo | toddler-daily-schedule | Daily Routines |  | toddler daily schedule printable | Picture schedule cards for ages 1 to 3, editable times |
| 92 | todo | reading-log-for-kids | Chore and Reward Charts |  | reading log printable for kids | Color a book spine per book, editable reading goal |
| 93 | todo | behavior-chart-for-kids | Chore and Reward Charts |  | behavior chart printable | Positive behavior focus with CDC praise tips |
| 94 | todo | allowance-chart-for-kids | Chore and Reward Charts |  | allowance chart printable | Save, spend, share jars to color, editable amounts |
| 95 | todo | summer-reading-challenge | Chore and Reward Charts |  | summer reading challenge printable | Color a square per day read, prize line |
| 96 | todo | school-morning-checklist | Daily Routines | back-to-school | school morning checklist printable | Tick boxes with pictures, editable times |
| 97 | todo | feelings-chart-for-kids | Daily Routines |  | feelings chart for kids | Faces to color, what helps when I feel this way |
| 98 | done 2026-11-23 | winter-break-boredom-buster-list | For Parents | winter | winter break activities for kids | Checklist of screen-free ideas by age, editable |
| 99 | todo | family-meal-planner | For Parents |  | weekly meal planner printable | Editable week grid with grocery list strip |
| 100 | todo | family-cleaning-schedule | For Parents |  | family cleaning schedule printable | Who does what grid with kid friendly icons |
| 101 | todo | babysitter-information-sheet | For Parents |  | babysitter information sheet printable | Editable emergency and routine details |
| 102 | todo | lunchbox-notes | For Parents |  | lunchbox notes printable | Cut out notes with jokes kids can color |
| 103 | todo | summer-bucket-list-for-kids | For Parents |  | summer bucket list printable | Editable checklist, ideas by age |
| 104 | todo | school-supply-checklist | For Parents | back-to-school | school supply checklist printable | Editable list by grade band |
| 105 | todo | trick-or-treat-safety-checklist | For Parents | halloween | trick or treat safety checklist | Checklist built from official safety guidance |
| 106 | done 2026-12-01 | christmas-i-spy | Activities | christmas | christmas i spy printable | Sleigh sack spilled rescue: count 8 kinds into boxes, find the hidden smiling star, add a total; easy 5 kinds version for preschool and answer key |
| 107 | done 2026-12-01 | elf-coloring-page | Coloring Pages | christmas | elf coloring page | Original elf toy workshop: find and tick toys, fix the train missing a wheel, block letter word puzzle; Invent a Toy version; parent toy safety check from CPSC and AAP |
| 108 | done 2026-12-02 | santa-sleigh-maze | Activities | christmas | christmas maze printable | Sleigh delivery maze: gifts on the true route spell a secret word (JOY easy, COOKIES hard), decoy letters in dead ends as a self check; rooftop village to color; easy, hard and answer key; NORAD Tracks Santa history from af.mil and Smithsonian |
| 109 | done 2026-12-02 | polar-bear-coloring-page | Coloring Pages | winter | polar bear coloring page | Polar bear mom and twin cubs on sea ice with fox, seal, walrus, beluga: count boxes and a lost penguin to find (no penguins in the Arctic); northern lights night version with 6 hidden snowflakes; animal facts from NPS, NOAA, National Geographic |
| 110 | done 2026-12-03 | christmas-bingo | Activities | christmas | christmas bingo printable | Class party bingo: 4 different 16 picture cards (16 of 24 pictures each) plus 24 cut-out caller cards to color; Line, 4 Corners, Big X and Blackout star tracker; poinsettia picture talk from UF/IFAS; CDC and AAP play notes |
| 111 | done 2026-12-03 | sledding-coloring-page | Coloring Pages | winter | sledding coloring page | Raccoon, fox and bear sled race down Snowy Hill: find 6 hidden mittens, safe sledder star check (helmet, feet first, sitting up, one per sled), pick the trophy winner; Lantern night run version with 6 hidden snowflakes; tips from KidsHealth, Nationwide Children's, OrthoInfo |
| 112 | done 2026-12-03 | christmas-board-game | Activities | christmas | christmas board game printable | Race to the North Pole roll and move game: 30 space track with candy cane shortcuts and snowdrift slides, 4 Arctic animal pawns to color and cut out, fold-up paper die; exact landing rule and Star challenge mode version; Arctic animal facts from NPS, USFWS, Audubon |
| 113 | done 2026-12-03 | ice-skating-coloring-page | Coloring Pages | winter | ice skating coloring page | Moose, bunny and otter skate party at an outdoor rink: 6 hidden bells, tangled skate trail puzzle (who dropped what), safe skater star check; Ice show night version with judging stars and string lights; tips from Children's Minnesota and Minnesota DNR |
| 114 | done 2026-12-06 | christmas-cookie-coloring-page | Coloring Pages | christmas | christmas cookie coloring page | Cookie Bakery Orders: baker bear and 9 cookies, 4 animal order tickets matched by clue with colored tags, crumb mystery to the mouse thief, sprinkle count; Cookie contest judging version with ribbons and a design your own plate; CDC and FDA raw dough rules for a real cookie afternoon |
| 115 | done 2026-12-06 | christmas-stocking-coloring-page | Coloring Pages | christmas | christmas stocking coloring page | Stocking Stuffer Race: 4 patterned stockings with editable name cuffs, sleepy puppy and kitten, 2 to 4 player roll and color dice race for 6 treats, big kid in-order rule; Pet treats race version; stocking and decoration fire safety from Illinois State Fire Marshal and NPS |
| 116 | done 2026-12-07 | bird-coloring-page | Coloring Pages | winter | bird coloring page | Winter Bird Feeder: 11 real backyard birds (cardinals, chickadees, blue jay, downy woodpeckers, juncos) at tube, tray and suet feeders; Feeder Count number bubbles, total and 5 hidden snowflakes; Who Am I? field mark clue cards version with hidden female cardinal; Christmas Bird Count family plan from Audubon, USFWS and Cornell Lab |
| 117 | done 2026-12-07 | snowman-cut-and-paste | Activities | winter | snowman cut and paste | Roll and Build a Snowman: dice key, snowy build mat, cut-out top hat, scarf, carrot nose, stick arms, buttons and bonus mittens; race for 2 or more players, order mode and 6 snowflake hunt; Snowman Party dress up version (crown, bow tie, glasses, earmuffs, hearts); wet vs powdery snow science from Scientific American and AccuWeather |
| 118 | done 2026-12-08 | snow-globe-coloring-page | Coloring Pages | winter | snow globe coloring page | Snowy Village globe: two houses, pines, snowman, fox and bunny on a sled; mission card with 5 hidden mittens, snowflake count box, sleepy cat window and wreath door; big kid add 5 flakes rule; Build your own globe version with 10 cut-out pieces; snow globe invention story from Smithsonian and Euronews, sunlight fire hazard from CPSC and CBS News |
| 119 | done 2026-12-09 | gingerbread-man-coloring-page | Coloring Pages | christmas | gingerbread man coloring page | Gingerbread Chase: cookie runs from a hen, pig and cow toward a river; 5 lost candy buttons to find, count the chasers, color clues, draw your own river crossing ending, act out the chase; Roll and decorate bake off version for 2 or 3 players with a big kid in-order mode; tale history from Smithsonian and Slate |
| 120 | done 2026-12-09 | new-years-eve-coloring-page | Coloring Pages | new-year | new years eve coloring page | Rooftop countdown party: owl, raccoon and bunny under a clock tower at 11:55 with a diamond ball to color; 10 countdown lights to color, 5 hidden party hats, balloon count, minutes to midnight clock math and a draw the hands big kid clock; Noon Year balloon drop version with a home plan; ball and time ball history from Times Square Alliance, NPR and Britannica |
| 121 | done 2026-12-10 | animal-tracks-in-the-snow | Activities | winter | animal tracks printable | Snow Track Detective: follow 5 tangled footprint trails (deer, rabbit, fox, squirrel, raccoon, real track patterns) from numbered signs to hiding spots, write the letter, check against track clue cards, find 4 acorns; Track Match memory cards version (12 cards with WILD and draw your own) and answer key; track facts from Maryland DNR, USFWS and Missouri MDC |
| 122 | done 2026-12-10 | nutcracker-coloring-page | Coloring Pages | christmas | nutcracker coloring page | Christmas Eve walnut hunt: big toy soldier nutcracker by the tree with 6 hidden walnuts, 3 peeking mice, button pattern, JOY block word, design a medal and name him; Land of Sweets dance version (color Hot Chocolate, Tea, Coffee, Candy Canes and dance like them, gumdrop count, invent a dancing sweet); ballet history from Britannica and New York City Ballet |
| 123 | done 2026-12-11 | ugly-christmas-sweater-coloring-page | Coloring Pages | christmas | ugly christmas sweater coloring page | Ugly Sweater Contest: bear, fox and bunny on stage in tree, reindeer and pom-pom sweaters; 5 hidden jingle bells, pom-pom count, finish the heart star star pattern, color the Silliest, Sparkliest and Coziest ribbons, big kid add 3 decorations; Design your own sweater roll and glue dice game with 10 cut-out patches; sweater history and Ugly Sweater Day (Dec 18, 2026) from Smithsonian, Saturday Evening Post, Mental Floss and timeanddate |
| 124 | done 2026-12-11 | christmas-dot-to-dot | Activities | christmas | christmas dot to dot | Mystery Christmas Eve visitor: 40 dots between a snowy house and a tree reveal a reindeer; draw the face, find 6 carrots, name the visitor; same picture as Count by 5s (to 200) and Count by 10s (to 400) versions plus answer key; Common Core K.CC.1 and 2.NBT.2 counting goals, reindeer antler facts from NPS and UAF |
| 125 | done 2026-12-13 | hibernation-coloring-page | Coloring Pages | winter | hibernation coloring page | Who is sleeping under the snow: cutaway forest with a mother bear and 2 cubs in a den, groundhog burrow, frozen wood frog under leaves, 3 snakes sharing a hole, turtle under pond ice, bats under a bridge; 5 hidden acorns, count the bears and snakes, color the ice cube sleeper, big kid true hibernator challenge; Bed Match memory game version (6 sleepers, 6 winter beds, easy and fact modes); hibernation facts from NPS, Missouri MDC and Delaware DNREC |
| 126 | done 2026-12-13 | igloo-coloring-page | Activities | winter | igloo coloring page | Build an Igloo dice race for two: two snow block igloos (16 blocks, ice window, tunnel, key block) to color by dice roll, bottom row first, even roll for the key block; northern lights, snowy owl, arctic fox, seal, 4 lost fish hunt, spiral rule for big kids; Math igloos version with sums 2 to 12 on the blocks and doubles for the key block; igloo facts from The Canadian Encyclopedia, Missouri MDC and Anchorage Daily News |
| 127 | done 2026-12-14 | christmas-train-coloring-page | Coloring Pages | christmas | christmas train coloring page | Delivery mission: six car holiday train (bear engineer, coal car, Gift Express car with editable train name, tree flatcar, bear, fox and bunny passengers, caboose) past Snowy Pines Station; 6 lost gifts to find, count passengers and gifts, number the cars 1 to 6, track tie pattern for big kids; Roll and load version with a dice key and 16 cut-out cargo pieces and passengers; Electric Express store window history from AAR, American Heritage and NRRHOF, train parts from NPS Steamtown |
| 128 | done 2026-12-14 | christmas-word-search | Activities | christmas | christmas word search | Picture word bank to color as each word is found, light up the tree tracker (1 ornament per word), race mode for two players; easy 8 by 8 (8 words, across and down) and hard 10 by 10 (12 words with diagonals) whose 19 leftover letters spell MERRY CHRISTMAS TO YOU; answer keys; POINSETTIA and REINDEER word stories from Illinois Extension, NPS and USGS |
| 129 | done 2026-12-15 | santa-coloring-page | Coloring Pages | christmas | santa coloring page | Santa on the Rooftop: Santa with gift over a brick chimney (12 brick shapes), toy sack, reindeer with bell collar, pine tree, moon and 7 stars; 6 lost things to find (candy cane, cookie, bell, mitten, glasses, toy car), count check boxes, editable reindeer name; Mirror Santa grid drawing version with helper dots and ornament progress row; 1823 poem and Thomas Nast history from Library of Congress, NORAD Santa tracking story from National Guard and Smithsonian |
| 130 | done 2026-12-15 | christmas-crossword | Activities | christmas | christmas crossword | Picture clue crossword: easy 8 words (3 to 4 letters) with letter counts, word bank and penguin mascot; hard 10 words with hint lines and 5 circled squares spelling CHEER; clue cards to color, Crossword Champ ribbon, read aloud and buddy modes; answer keys; first crossword history (Dec 21, 1913) from Library of Congress, Smithsonian and NPR |
| 131 | done 2026-12-16 | kwanzaa-coloring-page | Coloring Pages |  | kwanzaa coloring page | Kwanzaa table (Dec 26 to Jan 1): kinara with candle color mission (3 red left, black center, 3 green right), mkeka, fruit basket, corn, unity cup, gifts; seven symbols hunt, count row, one flame a night tracker; Seven Principles day chart version with Kuumba design challenge |
| 132 | done 2026-12-16 | winter-roll-and-graph | Activities | winter | winter roll and graph | Winter friends race: roll a die, color ice blocks for a snowman, penguin, mitten, cocoa, sled or polar bear up to a finish line, then answer put-together and compare graph questions; 2 dice snowball sums version where kids discover why 7 wins |
