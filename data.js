const split=s=>s.trim().split('\n').map(l=>l.split('|'));
// name|movements|meaning|Korean
const P=split(`
Chon-Ji|19|Heaven and earth|천지
Dan-Gun|21|Legendary founder of Korea|단군
Do-San|24|Patriot Ahn Chang-Ho|도산
Won-Hyo|28|Monk who brought Buddhism to Silla|원효
Yul-Gok|38|Philosopher Yi I|율곡
Joong-Gun|32|Patriot Ahn Joong-Gun|중근
Toi-Gye|37|Scholar Yi Hwang|퇴계
Hwa-Rang|29|Youth warriors of Silla|화랑
Choong-Moo|30|Admiral Yi Sun-Sin|충무
Kwang-Gae|39|King who regained lost territory|광개
Po-Eun|36|Loyalist poet Chong Mong-Chu|포은
Ge-Baek|44|Baekje general|계백
Eui-Am|45|Independence leader Son Byong Hi|의암
Choong-Jang|52|General Kim Duk Ryang|충장
Juche|45|Self-reliance philosophy|주체
Sam-Il|33|1 March independence movement|삼일
Yoo-Sin|68|General Kim Yoo Sin|유신
Choi-Yong|46|General Choi Yong|최영
Yon-Gae|49|General Yon Gae Somoon|연개
Ul-Ji|42|General Ul-Ji Moon Dok|을지
Moon-Moo|61|30th king of Silla|문무
So-San|72|Monk Choi Hyong Ung|서산
Se-Jong|24|King who created Hangul|세종
Tong-Il|56|Reunification of Korea|통일`);
// name|Korean|category|description
const T=split(`
Front kick|앞차기|Kicks|A straight kick to the front, driven from a raised knee.
Front snap kick|앞차부수기|Kicks|A fast, whipping kick with the ball of the foot.
Front rising kick|앞차올리기|Kicks|A straight-leg swing used to stretch and warm up.
Turning kick|돌려차기|Kicks|Pivot the supporting foot and strike with the ball of the foot.
Side piercing kick|옆차지르기|Kicks|Thrust the foot sword through the target.
Back piercing kick|뒤차지르기|Kicks|A straight backward thrust. Look before you kick.
Reverse turning kick|반대돌려차기|Kicks|A spinning kick that hooks back through the target.
Downward kick|내려차기|Kicks|Raise the leg high and drop onto the target.
Forefist punch|앞주먹 지르기|Strikes|Twist the fist on impact and pull the other hand to the hip.
Knife-hand strike|손칼 때리기|Strikes|Strike with the outer edge of the hand.
Back fist strike|등주먹 때리기|Strikes|Strike with the back of the first two knuckles.
Low block|낮은데 막기|Blocks|Outer forearm sweeps down to protect the lower body.
Rising block|추켜 막기|Blocks|Forearm rises to deflect an attack above the head.
Forearm guarding block|팔목 대비 막기|Blocks|Both forearms guard, usually in L-stance.
Walking stance|걷는 서기|Stances|Long stance with the front knee over the heel.
L-stance|니은자 서기|Stances|Most of the weight on the back leg.
Sitting stance|앉는 서기|Stances|Wide, even stance with knees pushed out.
Saju jirugi|사주 지르기|Fundamentals|Four-direction punch exercise.
Saju makgi|사주 막기|Fundamentals|Four-direction block exercise.`);
const E=['Push-ups','Squats','Sit-ups','Lunges','Burpees','Plank (seconds)','Skipping (seconds)','Hip flexor stretch (seconds)','Front split stretch (seconds)','Shadow sparring (seconds)'];
const B=[['10th kup, white','#fff'],['9th kup, yellow tip','#fff','#f5c400'],['8th kup, yellow','#f5c400'],['7th kup, green tip','#f5c400','#18874a'],['6th kup, green','#18874a'],['5th kup, blue tip','#18874a','#1f4fbf'],['4th kup, blue','#1f4fbf'],['3rd kup, brown tip','#1f4fbf','#7a4a24'],['2nd kup, brown','#7a4a24'],['1st kup, black tip','#7a4a24','#111'],['1st dan','#111'],['2nd dan','#111'],['3rd dan','#111'],['4th dan','#111'],['5th dan','#111'],['6th dan','#111']];
// patterns needed to grade from each belt
const N=[[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22],[23]];
const LV=['Not started','Learning','Drilling','Exam ready'];

T.push(['Saju tulgi','사주 뚫기','Fundamentals','Four-direction thrust exercise.'],['Taegeuk Il Jang','태극 1장','Fundamentals','White belt pattern of 18 movements. It stands for heaven and new beginnings.']);
const IL=['Turn left into a left walking stance: left low block.','Step forward into a right walking stance: right middle punch.','Turn around to your right into a right walking stance: right low block.','Step forward into a left walking stance: left middle punch.','Turn to face the front into a left front stance: left low block.','Stay in the stance: right middle punch.','Move the right foot into a right walking stance to the right: left inward block.','Step forward into a left walking stance: right middle punch.','Turn around to your left into a left walking stance: right inward block.','Step forward into a right walking stance: left middle punch.','Turn to face the front into a right front stance: right low block.','Stay in the stance: left middle punch.','Turn left into a left walking stance: left high block.','Right front kick, land in a right walking stance: right middle punch.','Turn around to your right into a right walking stance: right high block.','Left front kick, land in a left walking stance: left middle punch.','Turn to face the back into a left front stance: left low block.','Step into a right front stance: right middle punch with a kihap. Then turn back to ready stance.'];
