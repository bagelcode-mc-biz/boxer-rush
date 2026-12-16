// Persistent RPG progression. Item IDs and the previous save key stay compatible.
// Skill runtime IDs are array indices and never change. New skills are appended.
function skillTable(){
 if(skillTable.cache)return skillTable.cache;
 const A=(key,family,name,icon,unlock,action,period,range,power,more)=>({key,kind:'active',family,name,icon,...unlock,action,period,range,power,...more});
 const P=(key,family,name,icon,unlock,effect,amount,format,text,extra)=>({key,kind:'passive',family,name,icon,...unlock,effect,amount,format,text,...extra});
 const half={half:[.15,'pct']};
 return skillTable.cache=[
  A('jab','연타','연속 잽',0,{chapter:1},'jab',.8,44,.6,{knock:4,pose:1,hits:3,text:'가장 가까운 적에게 잽 3연타. 타당 공격력 {p}.'}),
  A('shockHook','휩쓸기','쇼크 훅',1,{chapter:1},'sweep',1.9,85,3.5,{knock:9,pose:3,radius:112,text:'반경 {r} 안의 모든 적에게 공격력 {p} 피해.'}),
  A('meteorRush','돌진','메테오 러시',2,{chapter:1},'rush',3.55,145,5.5,{knock:14,pose:5,text:'적이 가장 많이 늘어선 방향으로 관통 돌진. 공격력 {p} 피해.'}),
  A('uppercut','강타','어퍼컷',3,{chapter:1},'uppercut',2.8,68,3,{sub:'휩쓸기',knock:19,pose:3,radius:42,text:'목표에 공격력 {p}, 목표 주변 {r} 범위의 적에게 {p70} 피해.'}),
  A('crossCounter','반격','크로스 카운터',4,{chapter:1},'counter',4.1,140,2.8,{sub:'강타',knock:24,pose:1,text:'공격 준비 중인 적을 우선 노려 전방 부채꼴에 공격력 {p} 피해. 준비 동작을 끊으면 그 적에게 피해 150%와 1.5초 빈틈. 대상이 없으면 1.5초 대기 후 가까운 적을 칩니다.'}),
  A('blastWave','휩쓸기','폭렬 파동',5,{chapter:1},'blast',5.8,140,3.2,{knock:29,pose:5,radius:148,text:'반경 {r} 안의 모든 적에게 공격력 {p} 충격파.'}),
  A('afterimage','연타','잔영 연타',0,{chapter:2},'flurry',3.2,120,1.5,{knock:5,pose:1,hits:6,text:'한 대상에게 6연타. 타당 공격력 {p}.'}),
  A('ironStomp','가드','철벽 진각',4,{chapter:2},'stomp',6.2,90,2,{knock:39,pose:3,radius:100,guard:2,cut:.5,text:'반경 {r} 충격파로 공격력 {p} 피해 후 2초간 가드(받는 피해 -50%).'}),
  P('sweepMastery','휩쓸기','광역 숙련',1,{chapter:1},'damage',.35,'pct','연결한 휩쓸기 피해 +{v}'),
  P('dashInstinct','돌진','질주 본능',2,{chapter:1},'damage',.4,'pct','연결한 돌진의 직접 타격 피해 +{v}'),
  P('recoveryBreath','가드','회복 호흡',3,{chapter:1},'regen',.04,'pct','연결한 가드 발동 후 3초간 매초 최대 체력 {v} 회복'),
  P('bossHunter','강타','보스 사냥꾼',4,{chapter:1},'boss',.4,'pct','연결한 강타의 보스 대상 피해 +{v}'),
  P('meteorTrail','돌진','유성 러시',2,{job:3},'trail',.35,'pct','연결한 돌진이 지나간 궤적에 0.35초 뒤 지연 충격(돌진 위력의 {v})'),
  P('toughGuard','가드','강인한 가드',4,{chapter:1},'guardPlus',.15,'pct','연결한 가드의 피해 감소 +{v}p (최대 80%)'),
  P('goldRush','휩쓸기','골드 러시',5,{chapter:1},'gold',.5,'pct','연결한 휩쓸기로 처치한 일반 몬스터 골드 +{v}'),
  P('steelJab','연타','강철 잽',0,{job:1},'firstHit',.4,'pct','연결한 연타의 첫 타격 피해 +{v}'),
  P('comboInstinct','연타','연타 본능',3,{job:1},'refund',.15,'refund','연결한 연타가 적중할 때마다 쿨타임의 {v} 환급 (시전당 최대 {vmax})'),
  P('heavyHook','휩쓸기','강타 훅',1,{job:2},'focus',.5,'pct','연결한 휩쓸기 시전 때 가장 가까운 적에게 집중 타격 추가(스킬 위력의 {v})'),
  P('pressureRhythm','리듬','압박 리듬',4,{job:2},'leech',.03,'pct','연결한 리듬이 실제로 깎은 체력의 {v} 흡수 (초당 최대 체력 3%까지)'),
  P('rampageStep','돌진','폭주 스텝',2,{job:3},'flurry',.6,'pct','연결한 돌진 후 다음 기본 펀치가 3연타, 타당 피해 +{v}'),
  A('doubleJab','연타','더블 잽',0,{chapter:1},'doubleJab',1.3,60,1.3,{knock:6,pose:1,hits:2,text:'가까운 적 두 명에게 잽을 나눠 공격. 타당 공격력 {p}.'}),
  A('oneTwo','연타','원투 스트레이트',2,{chapter:1},'oneTwo',2.2,55,1.2,{sub:'강타',knock:10,pose:1,hits:2,second:2.6,open:1.5,text:'잽 {p} 뒤 스트레이트 {s}를 같은 적에게 연결. 두 번째 타격이 1.5초 빈틈을 만듭니다.'}),
  A('bodyBlow','강타','바디 블로',3,{chapter:2},'bodyBlow',3.6,50,3.4,{knock:12,pose:3,open:2.5,text:'몸통 강타로 공격력 {p} 피해, 2.5초 빈틈.'}),
  A('doubleHook','휩쓸기','더블 훅',1,{chapter:2},'doubleHook',3,90,2.2,{knock:12,pose:3,radius:100,hits:2,text:'반경 {r}의 왼쪽, 오른쪽 반원을 차례로 휩쓸어 각 공격력 {p} 피해.'}),
  A('slipStraight','회피','슬립 스트레이트',4,{chapter:1},'slip',3.4,50,3,{sub:'반격',knock:16,pose:5,evade:.45,text:'공격 준비를 감지해 0.45초 회피 후 공격력 {p} 스트레이트로 되받습니다. 골든 챔피언전에서는 돌진을 기다립니다.'}),
  A('highGuard','가드','하이 가드',4,{chapter:1},'guard',8,70,0,{knock:0,pose:3,guard:3,cut:.35,text:'가까이 적이 오면 3초간 가드(받는 피해 -35%). 다른 스킬은 계속 사용합니다.'}),
  A('checkHook','반격','체크 훅',1,{chapter:3},'checkHook',3.8,90,2.6,{sub:'휩쓸기',knock:30,pose:3,radius:100,text:'파고드는 적을 감지해 옆으로 빠지며 전방 {r} 범위에 공격력 {p} 훅. 공격 준비를 끊으면 150% 피해. 대상이 없으면 1.5초 대기 후 사용합니다.'}),
  A('feintOneTwo','리듬','페인트 원투',2,{chapter:3},'feint',3,55,1.4,{sub:'연타',knock:10,pose:1,hits:2,second:2.6,open:1.2,text:'가짜 잽으로 1.2초 빈틈을 만든 뒤 {p}, {s} 원투를 연결합니다.'}),
  P('oneTwoRhythm','연타','원투 리듬',2,{chapter:2},'lastHit',.4,'pct','연결한 연타의 연속 타격이 모두 적중하면 마지막 타격 +{v}'),
  P('leadHand','연타','리드핸드 숙련',0,{chapter:1},'followJab',.6,'pct','연결한 연타가 끝나면 주 목표에 후속 잽(공격력 {v})'),
  P('torque','강타','회전력',3,{chapter:2},'critPower',.3,'pct','연결한 강타의 크리티컬 피해 +{v}p'),
  P('guardBreaker','강타','가드 브레이커',3,{chapter:3},'openTime',1.5,'sec','연결한 강타가 만든 빈틈 지속 +{v}'),
  P('hookArc','휩쓸기','훅 궤적',1,{chapter:1},'range',.2,'pct','연결한 휩쓸기 범위 +{v}'),
  P('headMovement','회피','헤드 무브먼트',4,{chapter:3},'evadeTime',.3,'sec','연결한 회피의 판정 시간 +{v}'),
  P('lightFeet','회피','가벼운 발',2,{chapter:3},'lightFeet',.5,'pct','연결한 회피 후 3초간 기본 펀치 속도 +{v}'),
  P('chinGuard','가드','턱 보호',4,{chapter:2},'chin',.6,'pct','연결한 가드 중 처음 받는 타격 피해 추가 -{v}'),
  P('timing','반격','타이밍 포착',4,{chapter:2},'timingCrit',.4,'pct','연결한 반격이 공격 준비 중인 적에게 맞으면 크리티컬 확률 +{v}p'),
  P('counterReady','반격','역습 준비',4,{chapter:3},'counterReady',2,'pct','연결한 반격으로 공격을 끊으면 다음 기본 펀치 피해 +{v}'),
  P('deepBreath','리듬','복식 호흡',3,{chapter:3},'regen',.03,'pct','연결한 리듬 발동 후 3초간 매초 최대 체력 {v} 회복'),
  P('pacing','리듬','페이스 조절',5,{chapter:4},'pace',.05,'pct','연결한 리듬과 다른 액티브를 번갈아 쓰면 기세 +1 (6초, 최대 5중첩, 중첩당 피해 +{v})'),
  // 2차 확장 20종: 상태를 만드는 액티브와 그것을 터뜨리는 액티브, 두 계열을 잇는 가교 패시브.
  A('overhand','강타','오버핸드',3,{chapter:6},'overhand',5.5,60,6,{knock:26,pose:3,radius:80,text:'빈틈이 있는 적을 먼저 노려 공격력 {p} 내려찍기. 이 한 방으로 처치하면 주변 {r} 범위에 {p50} 충격파.'}),
  A('shovelHook','휩쓸기','쇼벨 훅',1,{chapter:2},'shovel',4.2,90,2,{sub:'강타',knock:14,pose:3,radius:95,open:1.5,text:'전방 부채꼴 {r} 범위에 공격력 {p} 피해를 주고, 맞은 적 모두에게 1.5초 빈틈을 만듭니다.'}),
  A('stepIn','돌진','스텝인 스트레이트',2,{chapter:4},'stepIn',3.4,220,4.2,{sub:'강타',knock:20,pose:5,text:'범위 안에서 가장 튼튼한 적에게 파고들어 공격력 {p} 스트레이트. 지나친 적에게 {p40} 피해. 맞은 적 모두에게 표식.'}),
  A('dashJab','돌진','연속 대시 잽',0,{chapter:3},'dashJab',3.6,130,1.5,{sub:'연타',knock:6,pose:1,hits:3,text:'가까운 적 세 명 사이를 오가며 잽 3타. 타당 공격력 {p}, 맞은 적에게 표식.'}),
  A('weavingHook','회피','위빙 훅',1,{chapter:5},'weave',4,90,2.4,{sub:'휩쓸기',knock:16,pose:3,radius:90,evade:.5,text:'공격을 감지하면 0.5초 회피한 뒤 주변 {r} 범위에 공격력 {p} 회전 훅. 회피하며 쓴 훅은 피해 2배. 대상이 없으면 1.5초 대기 후 사용합니다.'}),
  A('backstepJab','회피','백스텝 잽',0,{chapter:4},'backstep',3,70,1.3,{sub:'연타',knock:12,pose:1,hits:2,evade:.4,text:'공격을 감지하면 0.4초 회피하며 잽 2연타(타당 {p}). 이후 4초 안에 쓰는 다음 돌진 스킬 피해 +60%.'}),
  A('parryGuard','가드','패리 가드',4,{chapter:5},'parry',5,80,0,{sub:'반격',knock:0,pose:3,guard:1.2,cut:.7,text:'공격을 감지하면 1.2초간 받는 피해 -70%. 그 사이에 맞으면 패리 성공: 주변 적에게 2.5초 빈틈, 장착한 반격 스킬 쿨타임 초기화.'}),
  A('rushFinish','리듬','러시 피니시',2,{chapter:7},'rushFinish',6,60,.9,{sub:'연타',knock:5,pose:1,hits:4,text:'4연타에 기세 1중첩당 2타를 더합니다(기세 소모). 타당 공격력 {p}. 각성 중에는 기세 소모 없이 14연타.'}),
  P('oneTwoHook','연타','원투 훅',1,{chapter:3},'feed',.15,'sec2','연결한 연타가 적중할 때마다 연결한 휩쓸기 쿨타임 -{v}(시전당 최대 0.9초). 그 휩쓸기에 맞은 적은 4초간 연결한 연타 피해 +{bruise}.',{family2:'휩쓸기',more:{bruise:[.5,'pct'],...half}}),
  P('hitAndRun','돌진','치고 빠지기',2,{chapter:5},'evadeFeed',.5,'pct','연결한 회피를 쓰면 연결한 돌진의 남은 쿨타임 -{v}. 연결한 돌진을 쓰면 0.6초 회피 판정을 얻고, 다음 회피 스킬 피해 +{dashGuard}.',{family2:'회피',more:{dashGuard:[.8,'pct'],...half}}),
  P('counterBlow','가드','카운터 블로',4,{chapter:7},'rage',.4,'pct','연결한 가드 중에 맞을 때마다 분노 +1(최대 5). 연결한 강타가 분노를 모두 써서 1개당 피해 +{v}. 그 강타가 피니시나 처치를 하면 {strikeGuard} 동안 가드(-35%, 3초 대기).',{family2:'강타',more:{strikeGuard:[2,'sec'],...half}}),
  P('markBurst','돌진','표식 폭파',5,{chapter:4},'markBoom',.6,'pct','연결한 돌진의 표식 지속 +{markTime}. 연결한 휩쓸기의 표식 폭발 피해 +{v}p. 휩쓸기 한 번으로 표식 5개를 터뜨리면 연결한 돌진 쿨타임 초기화.',{family2:'휩쓸기',more:{markTime:[3,'sec'],...half}}),
  P('openingHunt','연타','빈틈 사냥',0,{chapter:6},'jabOpen',1.5,'sec','연결한 연타의 마지막 타격이 {v} 빈틈을 만듭니다(적마다 5초 대기). 연결한 강타가 피니시를 터뜨리면 연결한 연타 쿨타임 초기화, 그 연타의 다음 시전 피해 +{finishFeed}.',{family2:'강타',more:{finishFeed:[1,'pct'],...half}}),
  P('tempoUp','리듬','템포 업',3,{chapter:7},'tempo',.08,'pct','연결한 휩쓸기가 5명 이상 맞히면 기세 +1(2초 대기), 기세 1중첩당 그 휩쓸기 피해 +{v}. 연결한 리듬 스킬을 쓰면 연결한 휩쓸기의 남은 쿨타임 -{tempoFeed}.',{family2:'휩쓸기',more:{tempoFeed:[.3,'pct'],...half}}),
  P('pressure','연타','연속 압박',0,{chapter:2},'stackHit',.08,'pct','연결한 연타가 같은 적을 때릴 때마다 그 적에게 주는 피해 +{v} 누적(최대 10중첩, 5초 유지)'),
  P('vitalPoint','강타','급소 집중',3,{chapter:6},'finisherPlus',1.5,'mult3','연결한 강타의 피니시 배율 ×3 → ×{v}'),
  P('crowdPress','휩쓸기','다수 압박',1,{chapter:2},'crowd',.04,'pct','연결한 휩쓸기에 맞은 적 1명당 그 시전 피해 +{v}(최대 +100%)'),
  P('stepBoost','돌진','스텝 가속',2,{chapter:3},'killRefund',.2,'sec2','연결한 돌진으로 처치할 때마다 그 돌진 쿨타임 -{v}(시전당 쿨타임의 최대 절반)'),
  P('reflex','회피','반사신경',4,{chapter:5},'reflex',.3,'pct','연결한 회피로 실제 공격을 피하면 그 스킬 쿨타임 절반 환급, 2초간 모든 피해 +{v}'),
  P('lastRound','리듬','마지막 라운드',5,{chapter:8},'awakenPlus',2,'sec','연결한 리듬이 있으면 각성 지속 +{v}. 각성 중 연결한 리듬 피해 +{awakenDmg}.',{more:{awakenDmg:[1,'pct']}}),
  // 3차 확장 20종: 반격·가드·리듬을 다른 계열과 잇는 가교와, 한 스킬 안에서 준비와 마무리를 잇는 액티브.
  A('corkscrew','강타','코크스크루 스트레이트',2,{chapter:9},'corkscrew',4.5,62,4.5,{knock:22,pose:5,text:'공격력 {p} 직선 강타. 갑옷을 두른 적에게는 피해 2.5배를 주고 갑옷을 깨뜨립니다. 대상 뒤 한 줄의 적에게 {p50} 관통 피해.'}),
  A('pivotRush','돌진','피벗 러시',2,{chapter:10},'pivot',3.8,150,2.8,{sub:'휩쓸기',knock:12,pose:5,text:'적이 가장 많이 늘어선 방향으로 돌아 들어가 직선 위 모든 적에게 공격력 {p} 피해. 표식이 없는 적에게는 표식을 남기고, 이미 표식이 있는 적은 터뜨립니다.'}),
  A('sidestepHook','회피','사이드스텝 훅',1,{chapter:11},'sidestep',4.5,70,3.6,{sub:'강타',knock:20,pose:3,evade:.5,text:'공격을 감지하면 0.5초 회피하며 공격력 {p} 훅. 회피하며 쓴 훅은 대상에게 빈틈을 만들고 바로 피니시로 들어갑니다. 대상이 없으면 1.5초 대기 후 사용합니다.'}),
  A('shoulderRoll','가드','숄더 롤',4,{chapter:8},'shoulder',7,75,0,{sub:'연타',knock:0,pose:3,guard:2.5,cut:.4,text:'가까이 적이 오면 2.5초간 가드(받는 피해 -40%). 가드 중 맞을 때마다 어깨 충전 +1(최대 6), 다음 연타 스킬이 충전 1개당 피해 +25%.'}),
  A('fullCounter','반격','풀 카운터',4,{chapter:13},'fullCounter',6,90,5,{sub:'강타',knock:28,pose:1,evade:.4,text:'공격 준비나 위험 범위를 감지하면 0.4초 회피 후 뒷손으로 공격력 {p} 반격. 준비 동작을 끊으면 피해 150%와 1.5초 빈틈. 대상이 없으면 1.5초 대기 후 사용합니다.'}),
  A('intercept','반격','인터셉트 스트레이트',2,{chapter:12},'intercept',3.5,200,2.8,{sub:'돌진',knock:18,pose:5,text:'멀리서도 공격을 준비하는 적(보스·정예·침입자 우선)에게 파고들어 공격력 {p}. 준비 동작을 끊으면 피해 150%와 1.5초 빈틈. 대상이 없으면 1.5초 대기 후 가까운 적을 칩니다.'}),
  A('infight','리듬','인파이트 연계',3,{chapter:14},'infight',4.8,55,.9,{sub:'강타',knock:8,pose:1,hits:3,second:1.6,third:2.8,open:1.2,text:'머리 잽 {p} → 바디 훅 {p178}(빈틈 1.2초) → 어퍼컷 {p311} 3연계. 마지막 어퍼컷은 빈틈을 받아 피니시로 들어갑니다.'}),
  A('championRound','리듬','챔피언 라운드',5,{chapter:16},'champion',20,90,0,{knock:0,pose:3,steady:true,text:'8초간 챔피언 라운드: 모든 스킬 쿨타임이 1.3배 빨리 돌고 기본 펀치가 3연타가 됩니다. 시작할 때 기세 +2. 쿨타임 초기화 효과는 받지 않습니다.'}),
  P('counterFinish','반격','카운터 피니시',4,{chapter:11},'counterFinish',.5,'pct','연결한 반격이 공격 준비를 끊으면 연결한 강타 쿨타임 초기화. 연결한 강타가 피니시를 터뜨리면 연결한 반격의 남은 쿨타임 -{v}.',{family2:'강타',more:{...half}}),
  P('ironCounter','가드','철벽 반격',4,{chapter:12},'guardCounter',1,'sec','연결한 가드 중에 맞을 때마다 연결한 반격 쿨타임 -{v}(가드 한 번에 3회까지). 연결한 반격이 적중하면 {counterGuard} 동안 가드(-35%, 4초 대기).',{family2:'반격',more:{counterGuard:[1.5,'sec'],...half}}),
  P('slipCounter','회피','슬립 카운터',4,{chapter:10},'slipCounter',1,'pct','연결한 회피로 실제 공격을 피하면 연결한 반격의 다음 시전 피해 +{v}. 연결한 반격이 공격 준비를 끊으면 연결한 회피 쿨타임 초기화.',{family2:'반격',more:{...half}}),
  P('combination','리듬','콤비네이션',0,{chapter:9},'comboSet',.6,'pct','연결한 리듬 스킬을 쓰면 연결한 연타의 다음 시전 피해 +{v}. 연결한 연타가 한 번에 4타 이상 맞히면 기세 +1(2초 대기).',{family2:'연타',more:{...half}}),
  P('weakSpot','리듬','약점 노출',3,{chapter:13},'weakSpot',.6,'pct','연결한 리듬 스킬에 맞은 적은 4초간 연결한 강타 피해 +{v}. 연결한 강타가 피니시를 터뜨리면 연결한 리듬 쿨타임 초기화.',{family2:'강타',more:{...half}}),
  P('shockReturn','가드','충격 반사',1,{chapter:14},'guardWave',.3,'pct','연결한 가드 중에 맞을 때마다 충격 +1(최대 5). 연결한 휩쓸기가 충격을 모두 써서 1개당 피해 +{v}. 그 휩쓸기가 5명 이상 맞히면 {waveGuard} 동안 가드(-35%, 4초 대기).',{family2:'휩쓸기',more:{waveGuard:[1.5,'sec'],...half}}),
  P('heavyFinish','강타','묵직한 피니시',3,{chapter:9},'execute',1,'pct','연결한 강타가 적이 잃은 체력에 비례해 최대 +{v} 피해'),
  P('cleanup','휩쓸기','정리 본능',1,{chapter:10},'killRefund',.06,'sec2','연결한 휩쓸기로 처치할 때마다 그 휩쓸기 쿨타임 -{v}(시전당 쿨타임의 최대 절반)'),
  P('rangeFinder','연타','거리 재기',0,{chapter:8},'reach',.5,'pct','연결한 연타의 사거리 +{v}'),
  P('catchBreath','회피','숨 고르기',3,{chapter:11},'dodgeHeal',.08,'pct','연결한 회피로 실제 공격을 피하면 최대 체력의 {v} 회복(3초 대기)'),
  P('reCounter','반격','재반격',4,{chapter:12},'counterRetry',.4,'pct','연결한 반격이 공격 준비를 끊지 못하고 발동하면 쿨타임 {v} 환급'),
  P('nextRound','리듬','다음 라운드',5,{chapter:15},'roundStart',1.5,'pct','웨이브를 넘길 때마다 기세 +1, 연결한 리듬 쿨타임 초기화, 그 리듬의 다음 시전 피해 +{v}')
 ];
}
// Runtime order of the 20 skills saved before skill keys existed (save version 3 and earlier).
function legacySkillKeys(){return ['jab','shockHook','meteorRush','uppercut','crossCounter','blastWave','afterimage','ironStomp','sweepMastery','dashInstinct','recoveryBreath','bossHunter','meteorTrail','toughGuard','goldRush','steelJab','comboInstinct','heavyHook','pressureRhythm','rampageStep']}
const trialDuration=30;
// The standard target and reward thresholds are shared by every chapter.
const trialMilestones=[[1000,4],[2500,6],[5000,8],[12000,10],[30000,12],[75000,14],[200000,17],[500000,20]];
function skillUnlocked(skill,maxStage){
 return skill.job?Number.isInteger(s.job)&&s.job>=skill.job:Math.max(s.stage,maxStage)>=skill.chapter;
}
function initializeRpg(){
 const table=skillTable();
 const raw=s.rpg&&typeof s.rpg==='object'?s.rpg:{};
 const surpriseTypes=rewardEncounterTypes();
 // Seconds since the last save, read before anything saves again.
 initializeRpg.away=Number.isFinite(raw.lastSeen)?Math.max(0,(Date.now()-raw.lastSeen)/1000):0;
 const number=(value,fallback=0)=>Number.isFinite(value)&&value>=0?value:fallback;
 const ints=(value,length,fallback=0)=>Array.from({length},(_,i)=>Math.floor(number(value?.[i],fallback)));
 const encounters=Math.floor(number(raw.encounters));
 const migrateBonus=kind=>kind==='gear'?'skill':kind;
 const oldSurprise=migrateBonus(raw.lastSurprise);
 const lastSurprise=surpriseTypes.includes(oldSurprise)?oldSurprise:surpriseTypes[(encounters-1)%surpriseTypes.length]??null;
 // Remap per-skill arrays by stable key so a reordered or extended table keeps levels and shards.
 const savedKeys=Array.isArray(raw.skillKeys)?raw.skillKeys:legacySkillKeys();
 const byKey=(values,fallback)=>table.map(skill=>{const at=savedKeys.indexOf(skill.key);return Math.floor(number(at>=0?values?.[at]:undefined,fallback))});
 // Legacy stage n means n-1 bosses were defeated. Keep its ordinal and all earned unlocks.
 // A completed final run and a first attempt at 20-5 share an ordinal, never a completion flag.
 const runBest=Math.max(s.stage,Math.floor(number(raw.runMax)));
 const best=Math.max(runBest,Math.floor(number(raw.maxStage)));
 const legacyBest=Number.isSafeInteger(raw.legacyBest)?raw.legacyBest:!raw.dungeonClaims&&best>1?best:0;
 s.campaignComplete=s.stage>lastStage||s.stage===lastStage&&s.campaignComplete===true;
 s.stage=Math.min(s.stage,lastStage);
 if(s.campaignComplete){s.wave=ordinaryWaves;s.bossWall=false}
 const clearedStage=Math.min(lastStage,Math.max(best-1,Math.floor(number(raw.clearedStage)),s.campaignComplete?lastStage:0));
 const dungeonClaims=ints(raw.dungeonClaims,chapterCount).map(n=>Math.min(dungeonForgeClaimLimit,n));
 if(!Array.isArray(raw.dungeonClaims)){
  dungeonClaims[chapterNo()-1]=Math.min(dungeonForgeClaimLimit,Math.floor(number(raw.dungeonForgeClaims)));
 }
 // A later gate validates out-of-order clears in its own block, never in the next.
 const dungeonBests={},dungeonLast={},dungeonFirsts={};
 for(const kind of Object.keys(dungeonTiers)){
  const records=raw.dungeonBests?.[kind];
  const times=dungeonTiers[kind].map((_,i)=>{
   const seconds=records?.[i];
   return Number.isFinite(seconds)&&seconds>0&&seconds<=(kind==='raid'?90:60)?seconds:null;
  });
  let high=0;
  while(high<times.length){
   const gate=nextBreakthrough(high,times.length);
   if(gate&&times[gate-1])high=gate;
   else if(times[high])high++;
   else break;
  }
  times.fill(null,high);
  dungeonBests[kind]=times;
  const last=raw.dungeonLast?.[kind];
  dungeonLast[kind]=Number.isInteger(last)&&times[last-1]?last:high;
  // Gates cannot be skipped, so a count is sufficient for the first-reward ledger.
  const claimed=raw.dungeonFirsts?.[kind];
  dungeonFirsts[kind]=Math.max(Math.floor(high/dungeonBlockSize),
   Number.isInteger(claimed)&&claimed<=Math.floor(times.length/dungeonBlockSize)?claimed:0);
 }
 const state={
  version:4,rubies:Math.floor(number(raw.rubies,300)),skinShards:Math.floor(number(raw.skinShards)),
  gearShards:Math.floor(number(raw.gearShards)),tokens:Math.floor(number(raw.tokens)),
  forgeStones:Math.floor(number(raw.forgeStones)),forgeCrafts:Math.floor(number(raw.forgeCrafts)),
  forgeDraft:restoreForgeDraft(raw.forgeDraft),forgeLastResults:restoreForgeResults(raw.forgeLastResults),
  forgeRareRewardClaimed:raw.forgeRareRewardClaimed===true,
  legacyBest,clearedStage,dungeonClaims,dungeonBests,dungeonLast,dungeonFirsts,
  dungeonFarm:restoreDungeonFarm(raw.dungeonFarm,dungeonBests.dungeon.length),
  // The current-chapter view also supports players saved before the chapter split.
  get dungeonForgeClaims(){return this.dungeonClaims[chapterNo()-1]},
  set dungeonForgeClaims(n){this.dungeonClaims[chapterNo()-1]=Math.min(dungeonForgeClaimLimit,n)},
  skillKeys:table.map(skill=>skill.key),
  shards:byKey(raw.shards,6),skillLevels:byKey(raw.skillLevels,1).map(n=>Math.min(9999,Math.max(1,n))),
  machines:ints(raw.machines,3).map(n=>Math.min(50,n)),training:number(raw.training),
  taps:Math.floor(number(raw.taps)),auto:!!raw.auto,skin:Math.min(3,Math.floor(number(raw.skin))),
  skins:[...new Set([0,...(Array.isArray(raw.skins)?raw.skins:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<=3)])],
  stoneDay:Number.isSafeInteger(raw.stoneDay)?raw.stoneDay:seoulDay(number(raw.lastSeen,Date.now())),
  stonePayment:Math.floor(number(raw.stonePayment)),
  raidDay:raw.raidDay||'',raidUsed:Math.floor(number(raw.raidUsed)),raidExtra:Math.floor(number(raw.raidExtra)),
  passUntil:number(raw.passUntil),tickets:Math.min(ticketCapacity,Math.floor(number(raw.tickets,3))),
  ticketAt:Math.min(Date.now(),number(raw.ticketAt,Date.now())),
  // Preserve records earned against the previous chapter-specific trial bosses.
  trialBest:Math.floor(number(raw.trialBest)),
  trialStandardBest:Number.isFinite(raw.trialStandardBest)&&raw.trialStandardBest>=0?Math.floor(raw.trialStandardBest):null,
  firstLink:!!raw.firstLink,
  seconds:number(raw.seconds),encounters,lastSurprise,
  surpriseIn:number(raw.surpriseIn,25),invasionIn:number(raw.invasionIn,110),
  surpriseBag:[...new Set(Array.isArray(raw.surpriseBag)?raw.surpriseBag.map(migrateBonus).filter(kind=>surpriseTypes.includes(kind)&&kind!==lastSurprise):[])],
  log:Array.isArray(raw.log)?raw.log.slice(0,12).map(x=>String(x).slice(0,180)):[],
  sound:raw.sound!==false,maxStage:Math.min(lastStage,best),runMax:Math.min(lastStage,runBest),
  activeEncounter:raw.activeEncounter&&typeof raw.activeEncounter==='object'?{mode:String(raw.activeEncounter.mode),paid:!!raw.activeEncounter.paid}:null,
  tips:Array.isArray(raw.tips)?raw.tips.filter(x=>typeof x==='string').slice(0,40):[],slotLevels:ints(raw.slotLevels,7),lastSeen:number(raw.lastSeen,Date.now()),
  prestigePoints:Math.floor(number(raw.prestigePoints)),prestigeCount:Math.floor(number(raw.prestigeCount)),autoUpgrade:!!raw.autoUpgrade,
  bestCombo:Math.floor(number(raw.bestCombo)),bestHit:number(raw.bestHit),dummyBest:number(raw.dummyBest),
  deckVersion:raw.deckVersion||0,migratedFrom:raw.migratedFrom||(raw.version&&raw.version<4?raw.version:0)
 };
 state.shardFocus=table.find(skill=>skill.key===raw.shardFocus&&skillUnlocked(skill,state.maxStage))?.key??null;
 if(Object.hasOwn(raw,'raidFocus'))state.raidFocus=table.find(skill=>skill.key===raw.raidFocus)?.key??null;
 s.rpg=state;return state;
}

const skillData=skillTable();
const earlyHuntCooldownSkills=new Set(['meteorRush','shockHook','blastWave']);
const families=['연타','강타','휩쓸기','돌진','회피','가드','반격','리듬'];
const familyColors={연타:'#5cc8ff',강타:'#ff7d4f',휩쓸기:'#4fe0b5',돌진:'#ffb43d',회피:'#b98bff',가드:'#9cc0d6',반격:'#ff5a8a',리듬:'#f1dc63'};
const isActive=id=>skillData[id]?.kind==='active';
const isPassive=id=>skillData[id]?.kind==='passive';
// Slots: top row 0 1 2, bottom row 3 4 5. Only orthogonal neighbours connect.
const slotPairs=[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]];
const skillBook=$('skillBook'),contentWindow=$('contentWindow'),resultWindow=$('resultWindow');
let mode='field',basicCooldown=0,shieldTime=0,encounterRemaining=0,trialDamage=0;
// Combat states shared by the skill system.
let shieldCut=.5,chinCut=0,evadeTime=0,regenTime=0,regenRate=0,momentum=0,momentumTime=0,momentumPer=0;
// Second-wave states: marks are on enemies; these belong to the boxer.
let sessionDamage=0,sessionKills=0;
// Third-wave states.
let rollCharge=0,waveCharge=0,champTime=0,shieldFeeds=0,roundFresh=false,counterGuardAt=0,waveGuardAt=0,comboSetAt=0,dodgeHealAt=0;
let rage=0,dashBoostTime=0,evadeBoost=0,focusTime=0,focusBonus=0,parryTime=0,parryBy=null,evadeBy=null,shieldBy=null,strikeGuardAt=0,tempoAt=0,jabBoost={};
let punchHasteTime=0,punchHaste=0,flurryHits=0,flurryBonus=0,counterBonus=0,leechBudget=0,lastCast=null,hitQueue=[];
let readyTime=skillData.map(()=>0);
cd=skillData.map((skill,id)=>skill.kind==='active'?skillCooldown(id)*.35:0);
let companions=[],sleeping=false,lastSleepPaint=0,saveClock=0,menuClock=0;
const pendingResults=[];
const sleepIdleMs=60000;
let sleepStart=null,lastSleepInput=performance.now(),sleepDrag=null;
let passiveView=false,chosen=0,selectedSlot=null,movingSlot=null;
const bookSkillReadouts=[];
function skillOpen(id){return skillUnlocked(skillData[id],rpg.maxStage||0)}
function focusedSkill(){
 const id=skillData.findIndex(skill=>skill.key===rpg.shardFocus);
 return id>=0&&skillOpen(id)?id:null;
}
function linksWith(active,passive){
 const a=skillData[active],p=skillData[passive];
 return a.kind==='active'&&p.kind==='passive'&&(isFam(a,p.family)||(!!p.family2&&isFam(a,p.family2)));
}
function isFam(skill,family){return skill.family===family||skill.sub===family}
// A bridge passive names two families and works only while it touches a different active of each.
function bridgeWorks(passive,actives){
 const p=skillData[passive];
 return actives.some(a=>isFam(skillData[a],p.family)&&actives.some(b=>b!==a&&isFam(skillData[b],p.family2)));
}
function skillLinks(set){
 const pairs=[],ofActive={},ofPassive={};
 for(const [i,j] of slotPairs){
  for(const [x,y] of [[i,j],[j,i]]){
   const a=set[x],p=set[y];
   if(a==null||p==null||!skillOpen(a)||!skillOpen(p)||!linksWith(a,p))continue;
   pairs.push({active:a,passive:p,from:x,to:y});
   (ofActive[a]??=[]).push(p);(ofPassive[p]??=[]).push(a);
  }
 }
 const bridged={};
 for(const id in ofPassive)if(skillData[id].family2&&bridgeWorks(id,ofPassive[id]))bridged[id]=true;
 return {pairs,ofActive,ofPassive,bridged};
}
const equipped=()=>s.skillSets[s.skillSet];
let linkCache={key:'',value:null};
function currentLinks(){
 const key=s.skillSet+':'+equipped().join(',')+':'+s.stage+':'+s.job;
 if(linkCache.key!==key)linkCache={key,value:skillLinks(equipped())};
 return linkCache.value;
}
// Caps keep refunds, cooldown feeds and guards from looping or becoming permanent at high levels.
const effectCaps={refund:.25,chin:.9,evadeFeed:.8,tempoFeed:.6,strikeGuard:3,jabOpen:4,awakenPlus:5,feed:.45,counterFinish:.8,guardCounter:2,counterGuard:3,waveGuard:3,reach:1.5,dodgeHeal:.25,counterRetry:.7};
function passiveAmount(id,effect){
 const skill=skillData[id],base=effect===skill.effect?skill.amount:skill.more?.[effect]?.[0];
 if(base==null)return 0;
 const value=base*(1+(Math.min(rpg.skillLevels[id],passiveCap)-1)*.08);
 return Math.min(effectCaps[effect]??Infinity,value);
}
function passiveValue(id){return passiveAmount(id,skillData[id].effect)}
const passiveCap=30;
// Actives grow without a cap: +10% per level, compounding.
function skillLevelScale(id){return 1.1**(rpg.skillLevels[id]-1)}
// 승급: permanent points from the furthest chapter of a run. Each point adds 5% attack, health and gold.
// Gear slot enhancement: levels stay on the slot when gear is swapped. No cap; metal cost x1.12 per level.
function slotLevel(i){return rpg.slotLevels?.[i]||0}
function gearAttackScale(){return 1.04**(slotLevel(0)+slotLevel(4)+slotLevel(6))}
function gearHpScale(){return 1.04**(slotLevel(2)+slotLevel(3))}
function gearDefense(){return slotLevel(1)+slotLevel(5)}
function slotCost(i){return Math.ceil(10*1.12**slotLevel(i))}
function slotBonusText(i,level){
 const defense=i===1||i===5;
 const stat=defense?'방어 단계':i===2||i===3?'체력':'공격';
 const amount=value=>defense?'+'+value:'×'+fmtMul(1.04**value);
 return stat+' '+amount(level)+' → '+amount(level+1);
}
function enhanceSlot(i){
 const price=slotCost(i);if(s.material<price)return false;
 s.material-=price;rpg.slotLevels[i]++;trackEvent('slot_enhance',{slot:i,level:rpg.slotLevels[i],cost:price});
 if(rpg.slotLevels[i]%10===0){sfx('fever');announce(slots[i]+' 부위 강화 Lv.'+rpg.slotLevels[i]+' 달성')}else sfx('level');
 return true;
}
let slotUiSlot=0;
function updateSlotEnhance(item){
 let box=$('slotEnhance');
 if(!box){
  box=document.createElement('div');box.id='slotEnhance';box.innerHTML='<small></small><button></button>';$('bagForge').after(box);
  const b=box.querySelector('button');let timer=null,delay=0;
  const stop=()=>{clearTimeout(timer);timer=null;save()};
  const repeat=()=>{if(!enhanceSlot(slotUiSlot)){stop();updateBag();return}updateBag();delay=Math.max(50,delay*.8);timer=setTimeout(repeat,delay)};
  b.addEventListener('pointerdown',e=>{e.preventDefault();clearTimeout(timer);delay=280;repeat()});
  b.addEventListener('click',event=>{
   if(event.detail!==0||!enhanceSlot(slotUiSlot))return;
   save();updateBag();
  });
  for(const end of ['pointerup','pointerleave','pointercancel'])b.addEventListener(end,stop);
 }
 if(!item){box.hidden=true;return}
 box.hidden=false;slotUiSlot=item.slot;
 const level=slotLevel(item.slot),price=slotCost(item.slot),missing=Math.max(0,price-s.material);
 box.querySelector('small').textContent='부위 Lv.'+level+' · '+slotBonusText(item.slot,level);
 const b=box.querySelector('button');
 const lesson=currentGuide()?.id==='slot';
 box.classList.toggle('guideSlot',lesson);
 if(lesson)box.querySelector('small').textContent='교체해도 강화 유지\n'+slotBonusText(item.slot,level);
 b.textContent=(lesson?'부위 강화 · 금속 조각 ':'부위 강화 · ')+fmt(price)+'개'+(missing?'\n금속 조각 '+fmt(missing)+'개 부족':'');
 b.setAttribute('aria-label','부위 강화 · 금속 조각 '+fmt(price)+'개'+(missing?' · '+fmt(missing)+'개 부족':''));
 b.disabled=missing>0;
}
function prestigeMultiplier(){return 1+.05*(rpg.prestigePoints||0)}
function goldMultiplier(){return prestigeMultiplier()}
const prestigeOpenAt=20;
function prestigeGain(){
 const reached=rpg.runMax||s.stage;
 if(reached<prestigeOpenAt)return 0;
 // The first belt milestone is still 11. Each later chapter adds one step to the curve.
 return Math.floor((5+(reached-prestigeOpenAt)/stagesPerChapter)**1.5);
}
function prestigeReady(){return (rpg.runMax||s.stage)>=prestigeOpenAt}
let prestigeConfirm=0;
function doPrestige(){
 if(field||!prestigeReady())return;
 if(Date.now()-prestigeConfirm>4000){prestigeConfirm=Date.now();renderContent();return}
 const gain=prestigeGain(),before=prestigeMultiplier();
 questRows('guide');
 trackEvent('prestige',{runMax:rpg.runMax,gain,total:(rpg.prestigePoints||0)+gain});
 rpg.prestigePoints=(rpg.prestigePoints||0)+gain;rpg.prestigeCount=(rpg.prestigeCount||0)+1;rpg.runMax=1;
 for(const stat of stats)s[stat.key]=stat.key==='level'?1:0;
 s.stage=1;s.wave=1;s.gold=0;s.bossWall=false;s.routeX=hero.x;s.campaignComplete=false;
 s.lastBossReport=null;s.bossFailPower=s.bossFailHp=0;
 huntDowns=quickCredit=bossClock=0;bossAttempt=null;
 closeBossEntrance();closeChapterClear();updateBossDebrief();
 mobs=[];waveHunt=null;dash=null;defeated=0;wait=.5;hp=maxHp();hitQueue=[];combo=0;save();contentWindow.close();
 sfx('fever');kick(10);
 showResult('승급 완료',['챔피언 벨트 +'+gain+' · 누적 '+rpg.prestigePoints,'공격·체력·골드 ×'+fmtMul(before)+' → ×'+fmtMul(prestigeMultiplier()),'1-1부터 다시 시작합니다. 장비·스킬·전직·루비는 유지됩니다.','이미 깬 스테이지는 전투력에 따라 쾌속 진행합니다.']);
}
// Offline rewards: hunting at the current chapter, 60% efficiency, up to 12 hours.
function offlineReward(seconds){
 const capped=Math.min(seconds,12*3600),hpPerMob=huntLife();
 const rate=Math.min(14,estimatedDps(equipped(),false)*5/hpPerMob)*.6,kills=Math.floor(rate*capped);
 return {seconds:capped,kills,gold:kills*2*rewardScale()*goldMultiplier(),material:Math.floor(kills*.15),shards:Math.floor(kills*.004),
  training:rpg.auto?capped*trainingRate():0};
}
function returnDuration(seconds){
 const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60;
 return (hours?hours+'시간 ':'')+(minutes||hours?minutes+'분':Math.floor(seconds)+'초');
}
function offerDouble(o){
 const b=Object.assign(document.createElement('button'),{id:'resultBonus',textContent:'광고 보고 골드·금속 조각 2배'});
 $('resultClose').after(b);
 b.onclick=async()=>{
  b.disabled=true;
  if(await monetization.rewarded('offline_double')){
   s.gold+=o.gold;s.material+=o.material;save();
   if(b.isConnected&&resultWindow.open)appendResultRewards($('resultText'),'광고 보너스',[['골드',o.gold],['금속 조각',o.material]]);
  }
  b.remove();
 };
}
function grantOffline(seconds){
 if(seconds<60||field)return;
 const o=offlineReward(seconds);if(!o.kills&&!o.training)return;
 s.gold+=o.gold;s.material+=o.material;rpg.training+=o.training;
 for(let i=0;i<Math.min(o.shards,40);i++)rewardShards(1);
 const summary={
  duration:returnDuration(o.seconds),
  location:stageLabel()+' · 자동 사냥',
  status:'처치 '+fmt(o.kills)+(seconds>o.seconds?' · 최대 12시간 적용':''),
  rows:[['골드',o.gold],['금속 조각',o.material],['스킬 조각',Math.min(o.shards,40)],['훈련 포인트',o.training]].filter(([,amount])=>amount>0)
 };
 trackEvent('offline_reward',{seconds:Math.round(o.seconds),kills:o.kills});
 save();showResult('자리 비운 동안의 보상',returnResultLines(summary),[],{summary,onShow:()=>{if(monetization.adsReady())offerDouble(o)}});
}
// Combat feedback: hit-stop, screen shake, totals, combo, fever and synthesized sound.
let shake=0,hitStop=0,hitStopCool=0,combo=0,comboTime=0,fever=0,feverReadyAt=0,awaken=0,meter={},dummyMeter={};
const skillSynergyNotices=new Map();
function showSkillSynergy(id,label,priority=0){
 if(sleeping||id==null)return;
 const notice=skillSynergyNotices.get(id);
 if(notice?.until>time&&notice.label!==label&&notice.priority>=priority)return;
 skillSynergyNotices.set(id,{label,priority,until:time+1.4});
}
const synergyPercent=value=>Math.round(value*1000)/10+'%';
// Family resonance: a second linked passive makes the active x2, a third x3 (only the middle slots reach three).
function resonanceCount(links,id){return links.ofActive[id]?.length||0}
function resonanceOf(n){return n>=3?3:n===2?2:1}
function resonance(id){return isActive(id)?resonanceOf(resonanceCount(currentLinks(),id)):1}
function gainMomentum(per){
 if(awaken>0)return;
 momentum=Math.min(5,momentum+1);momentumTime=6;momentumPer=Math.max(momentumPer,per);
 if(momentum>=5&&awaken<=0){awaken=5+Math.max(0,...equipped().map(id=>id!=null&&isActive(id)?link(id,'awakenPlus'):0));momentum=0;kick(8);sfx('fever');announce('각성! 기세 5중첩 · '+awaken.toFixed(0)+'초간 스킬 쿨타임 2배 속도')}
}
function meterLines(source,count){
 const total=Object.values(source).reduce((a,b)=>a+b,0)||1;
 return Object.entries(source).sort((a,b)=>b[1]-a[1]).slice(0,count).map(([k,v])=>(k==='basic'?'기본 펀치':skillData[k].name)+' '+Math.round(v/total*100)+'% · '+dmgFmt(v));
}
function kick(power){if(!sleeping)shake=Math.min(12,Math.max(shake,power))}
function freeze(seconds){if(hitStopCool<=0&&!sleeping){hitStop=Math.max(hitStop,seconds);hitStopCool=.25}}
const sfx=(()=>{
 let audio=null,master=null;const last={};
 const gap={hit:.045,crit:.08,kill:.035,swing:.06};
 // Browsers only allow audio after a user gesture, so the context starts on the first tap.
 addEventListener('pointerdown',()=>{
  if(!audio){try{audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.5;master.connect(audio.destination)}catch{audio=null}}
  if(audio&&audio.state==='suspended')audio.resume();
 });
 function tone(type,freq,duration,volume,endFreq){
  const now=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,now);if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,now+duration);
  g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(master);o.start(now);o.stop(now+duration);
 }
 function noise(duration,volume,cutoff){
  const now=audio.currentTime,length=Math.floor(audio.sampleRate*duration),buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length)**2;
  const src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
  src.buffer=buffer;f.type='lowpass';f.frequency.value=cutoff;g.gain.value=volume;src.connect(f);f.connect(g);g.connect(master);src.start(now);
 }
 const sounds={
  hit:()=>{noise(.05,.16,1600);tone('sine',140,.07,.22,70)},
  crit:()=>{noise(.09,.3,3600);tone('square',260,.1,.1,90)},
  swing:()=>noise(.08,.07,5000),
  kill:()=>tone('triangle',620,.05,.06,980),
  boom:()=>{noise(.4,.45,700);tone('sine',80,.4,.5,32)},
  level:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>audio&&tone('triangle',f,.12,.1),i*60)),
  fail:()=>tone('sawtooth',220,.45,.1,70),
  forgeStrike:()=>{noise(.055,.11,4300);tone('triangle',780,.16,.14,535)},
  forgeSuccess:()=>{noise(.045,.08,4700);tone('triangle',587,.16,.13,743);tone('sine',880,.22,.08)},
  forgeHold:()=>{noise(.045,.07,2200);tone('triangle',285,.12,.1,210)},
  forgeFinish:()=>{tone('triangle',523,.18,.11,659);tone('sine',784,.24,.09)},
  forgeRare:()=>{tone('triangle',587,.3,.11,880);tone('sine',1175,.32,.08);tone('sine',1568,.23,.06)},
  fever:()=>[392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>audio&&tone('square',f,.1,.07),i*50))
 };
 return name=>{
  if(!audio||audio.state!=='running'||sleeping||rpg.sound===false)return;
  const now=audio.currentTime;if(now-(last[name]||0)<(gap[name]||0))return;last[name]=now;
  try{sounds[name]()}catch{}
 };
})();
function onKill(m){
 if(field?.practice)return;
 sessionKills++;
 combo++;comboTime=4;sfx('kill');
 if(combo>(rpg.bestCombo||0))rpg.bestCombo=combo;
 // Fever every 100-kill combo step, at most once per 30 seconds so it stays a highlight.
 if(combo%100===0&&time>=feverReadyAt){fever=6;feverReadyAt=time+36;kick(8);sfx('fever');announce('무쌍 피버! '+combo+'연속 처치 · 6초간 스킬과 펀치 가속')}
}
function castTotal(c,skill){
 if(isDungeonMode(mode)||c.total<=0||(c.hits<3&&skill.power<3))return;
 fx.push({type:11,x:hero.x,y:hero.y-74,t:0,life:.95,label:'총 '+combatDmgFmt(c.total),size:18+Math.min(12,c.kills),color:c.kills>=10?'#ff7bd8':null});
}
// One purchase path for manual and automatic training upgrades.
function buyStat(key,amount=1,quiet=false){
 const stat=stats.find(x=>x.key===key),quote=rankQuote(stat,amount);
 if(!quote.count||s.gold<quote.price)return false;
 const before=maxHp(),level=s[key];s.gold-=quote.price;s[key]+=quote.count;hp=Math.min(maxHp(),hp+maxHp()-before);
 questEvent('train',quote.count);
 if(sleepStart)sleepStart.goldSpent+=quote.price;
 if(stat.big&&Math.floor(s[key]/25)>Math.floor(level/25))rpgEvent('milestone',stat.name);else if(!quiet)rpgEvent('levelUp',stat.name);
 return true;
}
function autoUpgradeOpen(){return rpg.maxStage>=3||s.stage>=3||rpg.autoUpgrade}
let autoClock=0;
function runAutoUpgrade(dt){
 autoClock+=dt;if(autoClock<.5||!rpg.autoUpgrade||!autoUpgradeOpen())return;autoClock=0;
 // Attack first; health when it costs under a sixth of the next attack level (about 20 levels behind).
 for(let i=0;i<40;i++){
  const atk=rankQuote(stats[0],1).price,hpCost=rankQuote(stats[2],1).price,key=hpCost*6<atk?'health':'level';
  if(!buyStat(key,1,true))break;
 }
}
// Special enemy behaviour. Each type rewards a different deck:
// champion charges in a telegraphed lane (guard/evade), colossus raises armour that only an opening breaks (strike),
// invaders blink and snipe and shrug off area damage (single target), goblins run and escape (fast clear).
function threatNow(){
 for(const m of mobs){
  if(m.hp<=0)continue;
  if(m.heavySwing&&m.timer<.35)return m;
  if(m.warning&&m.warning.left<.35&&Math.hypot(hero.x-m.warning.x,hero.y-m.warning.y)<=56)return m;
  if(m.charge&&m.charge.phase==='aim'&&m.charge.left<.3&&laneHit(m.charge,hero.x,hero.y))return m;
  if(m.shot&&m.shot.left<.3)return m;
 }
 return null;
}
function laneHit(c,x,y){const rx=x-c.x,ry=y-c.y,f=rx*c.dx+ry*c.dy;return f>=-10&&f<=c.length&&Math.abs(rx*c.dy-ry*c.dx)<=28}
function bossHit(m){return m.type==='boss'?7*(m.enraged?1.3:1):1.4}
function breakArmor(m){
 m.armor=0;m.armorCd=9;
 recordBossMove(m,'armorBreaks');
 fx.push({type:11,x:m.x,y:m.y-70,t:0,life:.9,label:'갑옷 파괴!',size:18,color:'#9be2ff',art:'fxArmorBreak'});
 kick(6);sfx('crit');
}
function specialAi(m,dt,d,dx,dy){
 const opponent=m.ring,pace=dt*(opponent?.tempo||1);
 if(opponent?opponent.armor:m.ai==='colossus'){
  m.armorCd=(m.armorCd??(opponent&&isChapterBoss()?1:5))-pace;
  if(m.armor>0){m.armor-=dt;if(m.open>0)breakArmor(m)}
  else if(m.armorCd<=0){m.armor=4;m.armorCd=9;recordBossMove(m,'armorRaised')}
 }
 if(opponent?.retreat){
  m.retreatCd=(m.retreatCd??1.1)-pace;
  if(!m.charge&&m.retreatCd<=0&&m.state==='approach'&&d<=48){
   m.retreatCd=4.8;m.retreatLeft=.9;recordBossMove(m,'retreats');
   fx.push({type:11,x:m.x,y:m.y-68,t:0,life:.65,label:'백스텝',size:15,color:'#8fd7ff'});
  }
  if(m.retreatLeft>0){
   // Retreat within rush range, then give the boxer time to punish the step.
   const angle=Math.atan2(dy,dx),step=Math.min(dt*320,Math.max(0,120-d));
   m.x-=Math.cos(angle)*step;m.y-=Math.sin(angle)*step;
   m.retreatLeft-=dt;return true;
  }
 }
 if(opponent?.heavy){
  m.heavyCd=(m.heavyCd??1.2)-pace;
  if(!m.charge&&m.heavyCd<=0&&m.state==='approach'&&d<=39){
   m.heavyCd=4.6;m.heavySwing=true;m.state='windup';m.timer=.9;m.heading=Math.atan2(dy,dx);
   fx.push({type:11,x:m.x,y:m.y-76,t:0,life:.75,label:'강타 준비!',size:16,color:'#ffb676'});
   return true;
  }
 }
 if(opponent?opponent.charge:m.ai==='champion'){
  const chapterFight=!field&&s.wave===bossWave;
  if(!m.enraged&&m.hp<m.max*.5){m.enraged=true;announce((opponent?.name||'골든 챔피언')+' 분노 · 공격과 이동이 빨라집니다');kick(6)}
  const raid=mode==='raid';
  if(raid&&m.enraged&&field.chargePassed&&!m.raidRetreated&&!m.charge&&!(m.open>0)&&m.state==='approach'){
   // Break out of melee once, toward open space rather than into the nearest wall.
   m.raidRetreated=true;m.raidRetreatLeft=.32;
   m.raidStepX=m.x>=field.hero.x?-340:340;
   m.raidStepY=m.y>=field.hero.y?-230:230;
   fx.push({type:11,x:m.x,y:m.y-76,t:0,life:.55,label:'후퇴',size:15,color:'#ffd87e'});
  }
  if(m.raidRetreatLeft>0){
   const step=Math.min(dt,m.raidRetreatLeft);
   m.x+=m.raidStepX*step;m.y+=m.raidStepY*step;m.raidRetreatLeft-=step;
   if(m.raidRetreatLeft<=0&&raid&&isBreakthrough(field.tier)){
    m.raidRecharge=true;m.chargeCd=0;
    companions[0].readyAt=time;
    announce('돌파전 · 재돌진 준비! 차단 후 강타 기회');
   }
   return true;
  }
  m.chargeCd=(m.chargeCd??(chapterFight||raid ? .65 : 3))-pace*(m.enraged?1.4:1);
  if(m.charge){
   const c=m.charge;c.left-=dt;
   if(c.phase==='aim'){if(c.left<=0){c.phase='dash';c.left=.3;c.hit=false}return true}
   const step=c.length/.3*dt;m.x+=c.dx*step;m.y+=c.dy*step;
   if(!c.hit&&Math.hypot(hero.x-m.x,hero.y-m.y)<34){
    c.hit=true;
    if(raid&&!evadeTime&&!parryTime&&interceptRaidCharge(c))c.left=0;
    else{
     recordBossMove(m,takeHit(bossHit(m)*3.5));
     kick(8);sfx('boom');
    }
   }
   if(c.left<=0){m.charge=null;m.chargeCd=6;m.state='recover';m.timer=.8}
   return true;
  }
  const minChargeRange=m.raidRecharge?0:chapterFight?12:raid?28:50;
  if(m.chargeCd<=0&&d>minChargeRange&&d<260&&m.state==='approach'){
   const len=Math.min(300,d+70);m.charge={phase:'aim',left:.85,x:m.x,y:m.y,dx:dx/d,dy:dy/d,length:len};
   if(m.raidRecharge){m.raidRecharge=false;companions[1].readyAt=time}
   return true;
  }
  return false;
 }
 if(m.ai==='invader'){
  m.blinkCd-=dt;
  if(m.shot){
   m.shot.left-=dt;
   if(m.shot.left<=0){fx.push({type:7,x:m.x,y:m.y-12,a:Math.atan2(hero.y-m.y,hero.x-m.x),t:0,life:.3});takeHit(5);m.shot=null;m.blinkCd=2.2}
   return true;
  }
  if(m.blinkCd<=0){
   const a=Math.random()*Math.PI*2,r=95+Math.random()*40;
   fx.push({type:9,x:m.x,y:m.y,a:1,t:0,life:.3,sprite:mobSprite(m)});m.x=hero.x+Math.cos(a)*r;m.y=hero.y+Math.sin(a)*r*.7;m.shot={left:.7};m.blinkCd=4;return true;
  }
  return false;
 }
 if(m.ai==='event'){
  m.lifeLeft-=dt;
  if(m.lifeLeft<=0){m.hp=0;announce('이계 보상 몬스터가 돌아갔습니다');return true}
  return false;
 }
 if(m.ai==='goblin'){
  m.lifeLeft-=dt;
  if(m.lifeLeft<=0){mobs=mobs.filter(x=>x!==m);announce(m.label+'이(가) 보물을 들고 도망쳤습니다');return true}
  // Run ahead of the boxer along the road, zig-zagging; close enough to be caught by a fast-clearing deck.
  const ahead=hero.x+150+40*Math.sin(m.lifeLeft*1.7),tx=ahead,ty=fieldCenterY(ahead)+50*Math.sin(m.lifeLeft*2.3);
  const vx=tx-m.x,vy=ty-m.y,len=Math.hypot(vx,vy)||1,speed=d<90?120:70;
  m.x+=vx/len*Math.min(len,speed*dt);m.y+=vy/len*Math.min(len,speed*dt);
  if(Math.random()<dt*3)fx.push({type:3,x:m.x,y:m.y-28,t:0,life:.5,label:'💰'});
  return true;
 }
 return false;
}
function drawThreats(){
 for(const m of mobs){
  if(m.charge&&m.charge.phase==='aim'){
   const c=m.charge,a=Math.atan2(c.dy,c.dx),t=1-c.left/.85;
   ctx.save();ctx.translate(c.x,c.y);ctx.rotate(a);ctx.fillStyle='#ff3b2b'+(t>.7?'66':'38');ctx.fillRect(0,-28,c.length,56);
   ctx.fillStyle='#ffd06b88';ctx.fillRect(0,-28,c.length*t,56);ctx.strokeStyle='#ff6a3d';ctx.lineWidth=2;ctx.strokeRect(0,-28,c.length,56);ctx.restore();
  }
  if(m.shot){
   ctx.save();ctx.strokeStyle='#ff4fd0';ctx.globalAlpha=.5+.5*Math.sin(time*40);ctx.lineWidth=2+3*(1-m.shot.left/.7);ctx.setLineDash([8,6]);
   ctx.beginPath();ctx.moveTo(m.x,m.y-20);ctx.lineTo(hero.x,hero.y-20);ctx.stroke();ctx.restore();
  }
  if(m.armor>0){ctx.save();ctx.strokeStyle='#9be2ff';ctx.globalAlpha=.5+.3*Math.sin(time*10);ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(m.x,m.y-38,48,52,0,0,7);ctx.stroke();ctx.restore()}
  if(m.bonus){
   ctx.save();ctx.fillStyle='#000a';ctx.fillRect(m.x-18,m.y-58,36,4);ctx.fillStyle=m.ai==='invader'?'#ff79bd':'#ffe28b';ctx.fillRect(m.x-18,m.y-58,36*Math.max(0,m.lifeLeft/m.lifeMax),4);ctx.restore();
  }
 }
}
const tierColors=['','#7cc8ff','#c77dff','#ffd34d'];
function skillTier(id){const lv=rpg.skillLevels[id];return lv>=30?3:lv>=20?2:lv>=10?1:0}
function drawSkillGlow(e,t){
 const color=e.res||tierColors[e.tier],radius=34+22*(e.tier||0)+(e.res?14:0);
 const g=ctx.createRadialGradient(0,0,2,0,0,radius);g.addColorStop(0,color+'aa');g.addColorStop(1,color+'00');
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-t)*.8;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,radius,0,7);ctx.fill();
 if(e.tier>=2){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.globalAlpha=(1-t)*.6;ctx.beginPath();ctx.arc(0,0,radius*(.6+.6*t),0,7);ctx.stroke()}
 ctx.restore();
}
// Job aura: a coloured ground glow that grows with each advancement.
const jobColors=['','#47e6d0','#ff5fd2','#ffc23d'];
function drawJobAura(m){
 const c=jobColors[Math.min(3,s.job)],r=18+4*s.job+2*Math.sin(time*5);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35;const g=ctx.createRadialGradient(m.x,m.y-6,2,m.x,m.y-6,r*1.6);g.addColorStop(0,c+'cc');g.addColorStop(1,c+'00');
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(m.x,m.y-4,r*1.6,r*.7,0,0,7);ctx.fill();
 if(s.job>=2){ctx.globalAlpha=.5;ctx.fillStyle=c;for(let i=0;i<s.job*2;i++){const a=time*2+i*Math.PI*2/(s.job*2);ctx.fillRect(m.x+Math.cos(a)*r-1,m.y-24+Math.sin(a*1.3)*14,2,2)}}
 ctx.restore();
}
// Launch integration seams. The web build runs without any SDK; a native shell (Capacitor) or a
// hosting page can set window.BoxerSDK = {track(name, props), ads:{ready(), showRewarded(placement)}, iap:{buy(productId)}}.
// See docs/LAUNCH_INTEGRATION.md for the contract and event list.
const sessionId=Math.random().toString(36).slice(2,10)+Date.now().toString(36);
function trackEvent(name,props={}){
 const event={name,ts:Date.now(),session:sessionId,stage:s.stage,wave:s.wave,prestige:rpg.prestigeCount||0,...props};
 try{window.BoxerSDK?.track?.(name,event)}catch{}
 // Keep the latest 300 events locally so a later SDK hookup or QA can read what happened.
 try{const queue=JSON.parse(localStorage.getItem('boxer-analytics')||'[]');queue.push(event);localStorage.setItem('boxer-analytics',JSON.stringify(queue.slice(-300)))}catch{}
}
const monetization={
 adsReady(){try{return !!window.BoxerSDK?.ads?.ready?.()}catch{return false}},
 async rewarded(placement){
  trackEvent('ad_request',{placement});
  try{const ok=!!(await window.BoxerSDK.ads.showRewarded(placement));trackEvent(ok?'ad_reward':'ad_cancel',{placement});return ok}catch{trackEvent('ad_error',{placement});return false}
 }
};
// Probability disclosure, computed from the same numbers the game rolls with.
function oddsLines(){
 const lines=[
  '대장간 제작 · Lv. '+forgeLevel(),
  '· '+forgeOdds().map((chance,i)=>grades[i]+' '+forgePercent(chance)).join(' · '),
  '· 등급 안에서는 장비마다 같은 확률로 등장합니다. 10개 제작 시에도 한 개씩 누적 횟수를 적용합니다.',
  '· 추가 제련 성공 '+forgePercent(forgeRefineChance*10000)+' · 같은 부위에서 한 등급 상승합니다. 실패하면 등급을 유지합니다.',
  '· 누적 '+firstRareForgeLevel.crafts+'회 완성 시 레어 장비 1개를 추가 지급합니다. 미보유 레어부터 우선 선택합니다.','',
  '일반 처치 보상','· 금속 조각 +1: 12% · 추가 금속 조각 +1: 6.5%',
  '· 스킬 조각 1개: 7% (장착 스킬과 개방 스킬 중 각각 50% 확률로 균등. 빈 조합은 개방 스킬에서 배정)','· 필드 사냥에서 육성 대상 지정 시, 당첨된 조각의 '+shardFocusPercent+'%를 육성 대상에 배정',
  '· 스킨 조각 1개: 2.5% (일반 사냥만)','',
  '돌발 조우','· 65~100초 사냥마다 골드·스킬 조각·금속 조각 고블린, 이계 보상 몬스터 중 하나 등장','· 이계 침입 경고는 180~240초마다 등장 · 집중 공격을 선택할 수 있음','',
  '전투','· 크리티컬 확률 현재 '+Math.min(100,stats[5].value(s.critRate)).toFixed(0)+'% · 회피 확률 현재 '+stats[3].value(s.evade).toFixed(0)+'%'];
 return lines;
}
function showOdds(){
 preparePanel('확률 정보',oddsLines().join('\n'));
 panel.classList.add('oddsPanel');panel.addEventListener('close',()=>panel.classList.remove('oddsPanel'),{once:true});
 if(!panel.open)panel.showModal();trackEvent('odds_view',{});
}
// Keep the boxer readable inside a crowd: a bright ring on the ground and a marker above the head.
function drawHeroRing(){
 ctx.save();ctx.globalCompositeOperation='lighter';
 const g=ctx.createRadialGradient(hero.x,hero.y-2,3,hero.x,hero.y-2,26);g.addColorStop(0,'#7dfbe2aa');g.addColorStop(1,'#7dfbe200');
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(hero.x,hero.y-2,26,11,0,0,7);ctx.fill();
 ctx.globalAlpha=.75+.2*Math.sin(time*6);ctx.strokeStyle='#eafffb';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(hero.x,hero.y-1,17,7,0,0,7);ctx.stroke();ctx.restore();
}
function drawHeroMarker(){
 const y=hero.y-66+2*Math.sin(time*5);
 ctx.save();ctx.fillStyle='#7dfbe2';ctx.strokeStyle='#0d2a26';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(hero.x-6,y-7);ctx.lineTo(hero.x+6,y-7);ctx.lineTo(hero.x,y);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
}
// A counter that interrupts a wind-up feeds its bridge partners.
function onBroke(id,c){
 c.broke=true;
 for(const a of partners(id,'counterFinish','강타'))cd[a]=0;
 for(const a of partners(id,'slipCounter','회피'))cd[a]=0;
}
// 다음 라운드: each new wave readies the linked rhythm skill.
function onWaveCleared(){
 let any=false;
 for(const id of equipped())if(id!=null&&isActive(id)&&link(id,'roundStart')>0){if(!skillData[id].steady)cd[id]=0;any=true}
 if(any){roundFresh=true;gainMomentum(.05)}
}
function rpgEvent(name,data){
 if(name==='milestone')trackEvent('stat_milestone',{stat:data,level:data==='공격'?s.level:s.health});
 if(name==='milestone'){sfx('fever');kick(5);fx.push({type:11,x:hero.x,y:hero.y-80,t:0,life:1.1,label:data+' ×'+curve.mile+' 돌파!',size:20,color:'#7dffb0',art:'fxLevel'});announce(data+' Lv.'+(data==='공격'?s.level:s.health)+' 달성 · 배율 ×'+curve.mile)}
 if(name==='bossKill'){sfx('boom');kick(10);freeze(.12);fx.push({type:5,x:240,y:120,t:0,life:1.4,label:'CHAMPION K.O.'})}
 if(name==='bossFail')sfx('fail');
 if(name==='levelUp'&&time-(rpgEvent.lastLevel||-1)>.35){rpgEvent.lastLevel=time;sfx('level');fx.push({type:11,x:hero.x,y:hero.y-62,t:0,life:.7,label:data+' UP',size:15,color:'#7dffb0',art:'fxLevel'})}
}
function drawCombatOverlay(){
 if(awaken>0){
  ctx.save();ctx.globalAlpha=.3+.15*Math.sin(time*18);ctx.strokeStyle='#c77dff';ctx.lineWidth=10;ctx.strokeRect(5,5,W-10,H-10);
  ctx.globalAlpha=1;ctx.font='italic 900 17px system-ui';ctx.textAlign='left';ctx.lineWidth=4;ctx.strokeStyle='#2a0b3d';ctx.fillStyle='#e3b8ff';
  ctx.strokeText('각성 '+awaken.toFixed(1)+'초',14,H*.36);ctx.fillText('각성 '+awaken.toFixed(1)+'초',14,H*.36);ctx.restore();
 }
 if(fever>0){
  ctx.save();ctx.globalAlpha=.35+.15*Math.sin(time*14);ctx.strokeStyle='#ffc23d';ctx.lineWidth=14;ctx.strokeRect(0,0,W,H);
  ctx.globalAlpha=1;ctx.font='italic 900 18px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#4a2300';ctx.fillStyle='#ffd24d';
  ctx.strokeText('무쌍 피버 '+fever.toFixed(1)+'초',W/2,H*.215);ctx.fillText('무쌍 피버 '+fever.toFixed(1)+'초',W/2,H*.215);ctx.restore();
 }
 if(combo>=10&&!isDungeonMode(mode)){
  const size=20+Math.min(14,Math.log10(combo)*6),y=H*.36;
  ctx.save();ctx.textAlign='right';ctx.font='italic 900 '+size+'px system-ui';ctx.lineWidth=5;ctx.strokeStyle='#2b0f2c';ctx.fillStyle=combo>=100?'#ff7bd8':'#ffe25f';
  ctx.strokeText(combo+' COMBO',W-14,y);ctx.fillText(combo+' COMBO',W-14,y);
  ctx.fillStyle='#ffffff55';ctx.fillRect(W-114,y+6,100,4);ctx.fillStyle='#ffe25f';ctx.fillRect(W-114,y+6,100*comboTime/4,4);ctx.restore();
 }
}
function fmtMul(x){return x<10?x.toFixed(2):x<100?x.toFixed(1):fmt(x)}
function linkIn(links,active,effect){
 let total=0;
 for(const id of links.ofActive[active]||[]){
  // A bridge touching only one of its families gives its small fallback bonus and nothing else.
  if(skillData[id].family2&&!links.bridged[id]){if(effect==='damage')total+=passiveAmount(id,'half');continue}
  total+=passiveAmount(id,effect);
 }
 return total;
}
// Other actives joined to `active` through a working bridge that carries `effect`.
function partners(active,effect,family){
 const links=currentLinks(),out=[];
 for(const id of links.ofActive[active]||[]){
  if(!links.bridged[id]||!passiveAmount(id,effect))continue;
  for(const other of links.ofPassive[id])if(other!==active&&isFam(skillData[other],family)&&!out.includes(other))out.push(other);
 }
 return out;
}
// Expected single-target damage per second for a layout. Drives 전투력, the boss gate and the layout preview.
function estimatedDps(set=equipped(),boss=true,worn=s.worn){
 const links=skillLinks(set),crit=1+Math.min(1,stats[5].value(s.critRate)/100)*(stats[4].value(s.critPower)/100-1);
 let perSecond=.8/(.6/(1+rpg.machines[0]*.05));
 const opener=set.some(id=>id!=null&&skillOpen(id)&&['oneTwo','bodyBlow','feint','counter','slip','checkHook','shovel','parry','infight','sidestep','fullCounter','intercept'].includes(skillData[id].action))||Object.keys(links.bridged).some(id=>skillData[id].effect==='jabOpen');
 for(const id of set){
  if(id==null||!isActive(id)||!skillOpen(id))continue;
  const skill=skillData[id],power=skill.second?skill.power+skill.second+(skill.third||0):skill.power*(skill.hits||1);
  if(!power)continue;
  // A layout with an opener lets 강타 skills land finishers; count them at roughly x2 on average.
  const finish=opener&&isFam(skill,'강타')?2+linkIn(links,id,'finisherPlus')*.5:1;
  // Working bridges and stacking passives are counted at a rough average.
  const bridges=(links.ofActive[id]||[]).filter(p=>links.bridged[p]).length,extra=(1+.3*bridges)*(1+(boss?linkIn(links,id,'stackHit')*8:0));
  perSecond+=power*skillLevelScale(id)*(1+linkIn(links,id,'damage')+(boss?linkIn(links,id,'boss'):0))*resonanceOf(resonanceCount(links,id))*finish*extra/skill.period;
 }
 return heroAttack(worn)*crit*perSecond;
}
function combatPower(){return Math.round(estimatedDps())}
function link(active,effect){return active==null?0:linkIn(currentLinks(),active,effect)}
function skillCooldown(id){
 const {key,period}=skillData[id];
 const earlyHunt=mode==='field'&&isOrdinaryHunt()&&s.stage===1&&s.wave<=5;
 return earlyHunt&&earlyHuntCooldownSkills.has(key)?period*.82:period;
}
function linkCount(set,slot){
 const id=set[slot];if(id==null)return 0;
 const links=skillLinks(set);
 return (isActive(id)?links.ofActive[id]:links.ofPassive[id])?.length||0;
}
// Arrange a legacy compact preset so the most passives connect. Ties keep the saved order.
function arrangeDeck(ids){
 const list=ids.slice(0,6);while(list.length<6)list.push(null);
 let best=list.slice(),bestScore=skillLinks(best).pairs.length;
 const permute=(rest,picked)=>{
  if(!rest.length){const score=skillLinks(picked).pairs.length;if(score>bestScore){best=picked.slice();bestScore=score}return}
  for(let i=0;i<rest.length;i++){if(i&&rest[i]===rest[i-1])continue;permute([...rest.slice(0,i),...rest.slice(i+1)],[...picked,rest[i]])}
 };
 permute(list.slice().sort((a,b)=>(a??99)-(b??99)),[]);
 return best;
}
// Recommended layouts by skill key. Each slot lists fallbacks for skills that are still locked.
const deckTemplates={
 hunt:[['meteorRush'],['markBurst','sweepMastery'],['blastWave','doubleHook'],['sweepMastery','dashInstinct'],['shockHook'],['crowdPress','goldRush','heavyHook']],
 boss:[['oneTwo','jab'],['openingHunt','bossHunter'],['uppercut','bodyBlow'],['pressure','steelJab','leadHand'],['afterimage','doubleJab'],['vitalPoint','torque']],
 bossArmor:[['bodyBlow','oneTwo'],['bossHunter'],['uppercut'],['leadHand'],['oneTwo','jab'],['torque']],
 pursuit:[['meteorRush'],['dashInstinct'],['uppercut'],['bodyBlow'],['oneTwo'],['bossHunter']],
 counterBoss:[['crossCounter'],['timing'],['highGuard'],['oneTwo'],['bossHunter'],['uppercut']],
 guard:[['ironStomp','highGuard'],['toughGuard'],['highGuard','crossCounter'],['recoveryBreath'],['crossCounter','checkHook'],['timing']]
};
const practicePassive='sweepMastery';
const practiceId=skillData.findIndex(entry=>entry.key===practicePassive);
function starterHuntDeck(){
 const set=templateDeck('hunt');
 const slot=set.findIndex(id=>skillData[id]?.key===practicePassive);
 if(slot>=0)set[slot]=null;
 return set;
}
function templateDeck(name){
 const used=new Set();
 return deckTemplates[name].map(options=>{const id=options.map(key=>skillData.findIndex(skill=>skill.key===key)).find(n=>n>=0&&skillOpen(n)&&!used.has(n));if(id==null)return null;used.add(id);return id});
}
function usingTemplate(name){
 const set=equipped();
 return templateDeck(name).every((id,i)=>id===set[i]);
}
function validDeck(source){
 const used=new Set();
 return Array.from({length:6},(_,i)=>{
  const id=source?.[i];
  if(!Number.isInteger(id)||!skillData[id]||!skillOpen(id)||used.has(id))return null;
  used.add(id);return id;
 });
}
if(rpg.deckVersion<2){
 const fresh=!rpg.deckVersion&&!Array.isArray(s.skillSets);
 s.skillSets=Array.from({length:3},(_,i)=>{
  if(fresh)return i===0?starterHuntDeck():templateDeck(['hunt','boss','guard'][i]);
  const old=Array.isArray(s.skillSets?.[i])?s.skillSets[i]:[];
  // Version 3 presets were compact arrays without positions.
  return arrangeDeck([...new Set(old.filter(n=>Number.isInteger(n)&&skillData[n]&&skillOpen(n)))].slice(0,6));
 });
 rpg.deckVersion=2;
}
s.skillSets=Array.from({length:3},(_,i)=>validDeck(s.skillSets?.[i]));
s.skillSet=[0,1,2].includes(s.skillSet)?s.skillSet:0;
function formatValue(skill,value){
 if(skill.format==='sec')return value.toFixed(1)+'초';
 if(skill.format==='sec2')return value.toFixed(2)+'초';
 if(skill.format==='mult3')return (3+value).toFixed(1);
 if(skill.format==='refund')return (value*40).toFixed(0)+'%';
 return Math.round(value*100)+'%';
}
function skillText(id,{explainBridge=true}={}){
 const skill=skillData[id],level=rpg.skillLevels[id];
 if(skill.kind==='passive'){
  const v=passiveValue(id);
  let text=skill.text.replace('{vmax}',Math.round(v*200)+'%').replace('{v}',formatValue(skill,v));
  if(skill.family2&&explainBridge)text+=' '+skill.family+'·'+skill.family2+' 액티브에 모두 맞닿아야 작동하며, 한쪽만 닿으면 그 액티브 피해 +{half}만 적용됩니다.';
  for(const key in skill.more||{})text=text.replace('{'+key+'}',formatValue({format:skill.more[key][1]},passiveAmount(id,key)));
  return text;
 }
 const scale=skillLevelScale(id),pct=n=>fmt(Math.round(n*scale*100))+'%';
 return skill.text.replace(/\{p(\d+)\}/g,(_,n)=>pct(skill.power*n/100)).replace('{p}',pct(skill.power)).replace('{s}',pct(skill.second||0)).replace('{r}',skill.radius||0);
}
function gearAtGrade(grade,slot=null){
 const pool=catalog.filter(item=>item.grade===grade&&(slot===null||item.slot===slot));
 return pool[Math.floor(Math.random()*pool.length)];
}
const shardFocusPercent=30;
function grantSkillShards(count,allowFocus=false){
 let id=allowFocus?focusedSkill():null;
 if(id===null||Math.random()>=shardFocusPercent/100){
  const worn=equipped().filter(id=>id!=null),open=skillData.map((_,i)=>i).filter(skillOpen);
  const pool=worn.length&&Math.random()<.5?worn:open.length?open:skillData.map((_,i)=>i);
  id=pool[Math.floor(Math.random()*pool.length)];
 }
 rpg.shards[id]+=count;
 return skillData[id].name+' 조각';
}
function rewardShards(count,allowFocus=false){
 return grantSkillShards(count,allowFocus)+' +'+count;
}
function showEncounterNotice(message){
 $('encounterNotice').textContent=message;$('encounterNotice').classList.add('visible');
 clearTimeout(showEncounterNotice.timer);showEncounterNotice.timer=setTimeout(()=>$('encounterNotice').classList.remove('visible'),4500);
}
function announce(message){
 showEncounterNotice(message);
 recordMessage(message);
}
function recordMessage(message){
 rpg.log.unshift(message);rpg.log=rpg.log.slice(0,12);
}
const invasionBounty={rubies:25,tokens:20};
function rewardKill(m,source=null){
 if(field?.practice){defeated++;return}
 if(!field)questEvent('kill');
 if(m.bonus){
  const kind=m.bonus;
  let reward='';
  if(kind==='gold'){const g=250*rewardScale()*goldMultiplier();s.gold+=g;reward='골드 +'+fmt(g)}
  if(kind==='skill')reward=rewardShards(5,true);
  if(kind==='forge'){s.material+=150;reward='금속 조각 +150'}
  if(kind==='event'){rpg.tokens+=12;reward='이계 인장 +12'}
  if(kind==='invader'){
   clearInvasion();rpg.rubies+=invasionBounty.rubies;rpg.tokens+=invasionBounty.tokens;
   reward='루비 +'+invasionBounty.rubies+' · 이계 인장 +'+invasionBounty.tokens;
  }
  announce(m.label+' 처치 · '+reward);if(kind!=='skill')rewardShards(2);save();return;
 }
 const goldBonus=m.type==='boss'?0:link(source,'gold');
 defeated++;s.gold+=(m.type==='boss'?100:2*(1+goldBonus))*rewardScale()*goldMultiplier();
 if(goldBonus>0)showSkillSynergy(source,'골드 +'+synergyPercent(goldBonus),3);
 if(Math.random()<.12)s.material++;
 if(Math.random()<.07)rewardShards(1,!field);
 if(!field&&Math.random()<.025)rpg.skinShards++;
 if(m.elite){rewardShards(3);s.material+=5;announce('정예 격파 · 스킬 조각 +3 · 금속 조각 +5')}
 if(mode!=='raid'&&Math.random()<.065)s.material++;
}
function rewardEncounterTypes(){return ['gold','skill','forge','event']}
function nextRewardEncounter(){
 if(!rpg.surpriseBag.length){
  const bag=rewardEncounterTypes();
  for(let i=bag.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];
  }
  if(bag[0]===rpg.lastSurprise){
   const j=1+Math.floor(Math.random()*(bag.length-1));[bag[0],bag[j]]=[bag[j],bag[0]];
  }
  rpg.surpriseBag=bag;
 }
 const kind=rpg.surpriseBag.shift();
 rpg.lastSurprise=kind;rpg.encounters++;
 return kind;
}
function makeSpecial(kind){
 const labels={gold:'골드 무더기 고블린',skill:'스킬 조각 고블린',forge:'금속 조각 고블린',event:'이계 보상 몬스터',invader:'이계 침입자'};
 const invader=kind==='invader',life=20*enemyScale()*(invader?14:5),span=invader?45:kind==='event'?40:25;
 return {x:hero.x+125,y:hero.y-65,type:invader?'school':'hood',bonus:kind,label:labels[kind],ai:invader?'invader':kind==='event'?'event':'goblin',lifeLeft:span,lifeMax:span,blinkCd:2,
  hp:life,max:life,hit:0,phase:0,style:3,hand:1,slamCooldown:2,warning:null,state:'approach',timer:0,heading:0};
}
let invasion=null;
function focusedInvader(range=Infinity){
 const mob=invasion?.mob;
 return !field&&s.wave!==bossWave&&invasion?.focused&&mob?.lifeLeft>0&&mob.hp>0&&distance(mob)<=range?mob:null;
}
function renderInvasion(){
 const prompt=$('invasionPrompt');prompt.hidden=!invasion||!!field||s.wave===bossWave;
 if(prompt.hidden)return;
 const {mob,warning,focused}=invasion,label=$('invasionStatus'),timer=$('invasionTimer'),button=$('invasionFocus');
 const text=mob?(focused?'이계 침입자 집중 공격 중':'이계 침입자 출현'):(focused?'이계 침입자 집중 공격 예약':'이계 침입 징후');
 const seconds=Math.ceil(mob?.lifeLeft??warning)+'초';
 const action=focused?'집중 해제':'집중 공격';
 if(label.textContent!==text)label.textContent=text;
 if(timer.textContent!==seconds)timer.textContent=seconds;
 if(button.textContent!==action)button.textContent=action;
}
function clearInvasion(){
 if(!invasion)return;
 const mob=invasion.mob;
 if(mob&&mobs.includes(mob))mobs=mobs.filter(m=>m!==mob);
 if(mob&&field?.mobs.includes(mob))field.mobs=field.mobs.filter(m=>m!==mob);
 invasion=null;renderInvasion();
}
function toggleInvasionFocus(){
 if(!invasion||field||s.wave===bossWave)return;
 invasion.focused=!invasion.focused;
 const mob=invasion.mob;
 if(mob){
  if(invasion.focused){
   mob.x=hero.x+125;mob.y=hero.y-65;mob.state='approach';mob.timer=0;mob.blinkCd=2;
   mobs.push(mob);
  }else{
   mob.shot=null;mobs=mobs.filter(m=>m!==mob);
  }
 }
 renderInvasion();
}
function updateInvasion(dt){
 if(!invasion)return;
 if(field)return;
 if(s.wave===bossWave){clearInvasion();return}
 const mob=invasion.mob;
 if(!mob){
  invasion.warning-=dt;
  if(invasion.warning<=0){
   invasion.mob=makeSpecial('invader');
   if(invasion.focused)mobs.push(invasion.mob);
  }
 }else{
  mob.lifeLeft-=dt;
  if(mob.lifeLeft<=0){
   clearInvasion();announce('이계 침입자가 차원 너머로 사라졌습니다');return;
  }
  if(invasion.focused&&!mobs.includes(mob)){clearInvasion();return}
 }
 renderInvasion();
}
const invasionReward=Object.assign(document.createElement('p'),{
 className:'invasionReward',textContent:'격파 보상  루비 '+invasionBounty.rubies+' · 이계 인장 '+invasionBounty.tokens
});
$('invasionFocus').before(invasionReward);
$('invasionFocus').onclick=toggleInvasionFocus;
$('invasionIgnore').onclick=clearInvasion;
function resetCombatStates(){
 skillSynergyNotices.clear();
 shieldTime=0;shieldCut=.5;chinCut=0;evadeTime=0;regenTime=0;regenRate=0;momentum=0;momentumTime=0;
 punchHasteTime=0;flurryHits=0;counterBonus=0;lastCast=null;readyTime=skillData.map(()=>0);
 rollCharge=0;waveCharge=0;champTime=0;shieldFeeds=0;roundFresh=false;
 rage=0;dashBoostTime=0;evadeBoost=0;focusTime=0;parryTime=0;parryBy=null;evadeBy=null;shieldBy=null;jabBoost={};
}
function raidSupportCue(companion,target){
 companion.action={...target,until:time+.7};
}
function interceptRaidCharge(charge){
 const guard=companions[0];
 if(!guard||time<guard.readyAt)return false;
 guard.readyAt=time+14;guard.blocks++;
 if(!companions[1].openings)companions[1].readyAt=time;
 raidSupportCue(guard,{x:hero.x-charge.dx*25,y:hero.y-charge.dy*25});
 announce(guard.name+' · 수비 지원 · 돌진 차단');
 kick(5);sfx('crit');
 return true;
}
function moveCompanion(ally,x,y,dt){
 const action=ally.action?.until>time?ally.action:null;
 const dx=(action?.x??x)-ally.x,dy=(action?.y??y)-ally.y;
 const speed=action?455:260,ratio=Math.min(1,dt*speed/Math.max(.01,Math.hypot(dx,dy)));
 ally.x+=dx*ratio;ally.y+=dy*ratio;
 keepInArena(ally);
}
function updateRaidSupport(dt){
 const [guard,opener]=companions,target=mobs.find(m=>m.type==='boss'&&m.hp>0);
 if(!target)return;
 const charge=target.charge;
 if(charge&&time>=guard.readyAt)moveCompanion(guard,hero.x-charge.dx*27,hero.y-charge.dy*27,dt);
 else moveCompanion(guard,hero.x-54,hero.y-48,dt);
 moveCompanion(opener,target.x+(target.x>field.hero.x?-58:58),target.y+52,dt);
 if(time<opener.readyAt||charge||target.state!=='recover'||target.open>0||distance(target)>90)return;
 opener.readyAt=time+11;opener.openings++;
 openUp(target,2);target.raidOpening=true;
 raidSupportCue(opener,{x:target.x+(target.x>field.hero.x?-36:36),y:target.y+24});
 const blocked=time-field.chargePassedAt<.25&&guard.readyAt-time>13;
 announce((blocked?'돌진 차단 → ':'')+'빈틈 2초 · '+(hasHeavySkill()?'강타로 피니시':'추가 피해 +25%'));
}
function creditRaidFinisher(target,dealt){
 target.raidOpening=false;companions[1].finishers++;
 field.finisherDamage+=dealt;
 announce('동료 연계 · 피니시 피해 '+combatDmgFmt(dealt));
}
function updateRpg(dt){
 shieldTime=Math.max(0,shieldTime-dt);evadeTime=Math.max(0,evadeTime-dt);punchHasteTime=Math.max(0,punchHasteTime-dt);
 if(shieldTime<=0){chinCut=0;shieldBy=null}
 champTime=Math.max(0,champTime-dt);dashBoostTime=Math.max(0,dashBoostTime-dt);focusTime=Math.max(0,focusTime-dt);parryTime=Math.max(0,parryTime-dt);if(evadeTime<=0)evadeBy=null;
 momentumTime=Math.max(0,momentumTime-dt);if(momentumTime<=0)momentum=0;
 leechBudget=Math.min(maxHp()*.03,leechBudget+maxHp()*.03*dt);
 for(let i=0;i<readyTime.length;i++)readyTime[i]=cd[i]>0?0:readyTime[i]+dt;
 if(s.stage>rpg.runMax)rpg.runMax=s.stage;
 if(s.stage>rpg.maxStage)rpg.maxStage=s.stage;
 comboTime-=dt;if(comboTime<=0)combo=0;fever=Math.max(0,fever-dt);awaken=Math.max(0,awaken-dt);
 for(const k in meter)meter[k]*=Math.exp(-dt/30);
 if(regenTime>0){regenTime-=dt;hp=Math.min(maxHp(),hp+maxHp()*regenRate*dt);if(regenTime<=0)regenRate=0}
 updateInvasion(dt);
 if(!field&&s.wave!==bossWave&&mobs.some(m=>!m.bonus)){
  rpg.seconds+=dt;rpg.surpriseIn-=dt;rpg.invasionIn-=dt;
  if(rpg.surpriseIn<=0){
   const mob=makeSpecial(nextRewardEncounter());mobs.push(mob);announce(mob.label+' 출현');
   rpg.surpriseIn=65+Math.random()*35;save();
  }
  if(rpg.invasionIn<=0){
   invasion={warning:5,mob:null,focused:false};announce('이계 침입 징후 · 곧 차원문이 열립니다');
   rpg.invasionIn=180+Math.random()*60;renderInvasion();save();
  }
 }
 if(field){
  encounterRemaining-=dt;
  if(encounterRemaining<=0){finishEncounter(mode==='trial'||mode==='dummy');return}
  if(mode==='raid')updateRaidSupport(dt);
 }
}
function seoulDay(now=Date.now()){return Math.floor((now+9*3600000)/86400000)}
function nextDailyStones(){
 const midnight=(seoulDay()+1)*86400000-9*3600000;
 return chapterRewards(rpg.maxStage).daily+(rpg.passUntil>midnight?monthlyStones:0);
}
function dailyStoneText(){
 return '최고 스테이지 '+stageLabel(rpg.maxStage)+' · 한국 시간 0시 자동 지급'+(rpg.stonePayment?' · 오늘 +'+rpg.stonePayment+'개 지급 완료':' · 내일부터 지급');
}
function grantDailyStones(){
 const day=seoulDay();
 if(day<=rpg.stoneDay)return;
 // One settlement per login day. The first day establishes the baseline.
 rpg.stoneDay=day;
 const bonus=passActive()?monthlyStones:0;
 rpg.stonePayment=chapterRewards(rpg.maxStage).daily+bonus;
 rpg.forgeStones+=rpg.stonePayment;
 announce('일일 정산 · 최고 스테이지 '+stageLabel(rpg.maxStage)+' · 제련석 +'+rpg.stonePayment+(bonus?' (월정액 포함)':''));
 save();
}
function showChapterRewards(){
 const bundle=chapterRewards(),nextStart=chapterNo()*stagesPerChapter+1;
 const next=nextStart<=lastStage?chapterRewards(nextStart):null;
 preparePanel('챕터 보상',dailyStoneText());
 renderPanelStats([
  ['다음 일일 정산','제련석 +'+nextDailyStones()+'개'],
  [stageLabel()+' 보스',bossLootText()],
  ...(s.stage<lastStage?[[stageLabel()+' → '+stageLabel(s.stage+1),'사냥 골드 +'+goldIncrease(s.stage)+'%']]:[]),
  ['던전 보너스',dungeonForgeClaimsLeft()+' / '+dungeonForgeClaimLimit+'회 남음'],
  ...(next?[['다음 지역',stageLabel(nextStart)+' · '+chapterStreet(nextStart).name]]:[]),
  ['던전 기본 금속 조각',next?bundle.metal+' → '+next.metal:bundle.metal+'개'],
  ['던전 기본 스킬 조각',next?bundle.shards+' → '+next.shards:bundle.shards+'개']
 ]);
 panelButton('대장간 열기',()=>{panel.close();openForge()}).classList.add('uiPrimary');
 panelButton('최근 획득 기록',()=>showRecentLog('record'));
}
// Only the transition from the street plays this beat. Retry, reload and raid
// start through different paths. Count down in combat time, before any hits.
let bossEntranceLeft=0;
function closeBossEntrance(){
 bossEntranceLeft=0;
 $('bossEntrance').hidden=true;
}
function showBossEntrance(){
 if(sleeping||document.hidden||document.querySelector('dialog[open]'))return;
 closeChapterClear();
 clearInvasion();
 fx=[];poseTime=0;
 const opponent=ringBoss();
 $('bossSpeakerArt').src=assets[bossPortrait()];
 $('bossSpeakerArt').style.filter=opponent.filter;
 $('bossSpeaker').textContent=opponent.name;
 $('bossLine').textContent=opponent.line;
 bossEntranceLeft=s.stage===1||isChapterBoss()?3.5:1.2;
 $('bossEntrance').hidden=false;
}
function holdBossEntrance(dt){
 if(field||sleeping||document.hidden||document.querySelector('dialog[open]')){
  closeBossEntrance();
  return false;
 }
 bossEntranceLeft-=dt;
 if(bossEntranceLeft<=0)closeBossEntrance();
 return true;
}
$('bossEntrance').onclick=closeBossEntrance;
let clearTimer;
function closeChapterClear(){
 clearTimeout(clearTimer);
 $('chapterClear').hidden=true;
}
function showChapterClear(cleared,previousBest,reward){
 const before=chapterRewards(cleared),after=chapterRewards();
 const newDaily=nextDailyStones(),oldDaily=newDaily-chapterRewards(rpg.maxStage).daily+chapterRewards(previousBest).daily;
 const title=s.campaignComplete?'챔피언의 길 완주':stageLabel()+' · '+chapterStreet().name;
 const loot=reward.stones?'제련석 +'+reward.stones+(reward.rubies?'　루비 +'+reward.rubies:''):'최초 보상 수령 완료';
 const message=stageLabel(cleared)+' 보스 격파 · '+title+' · '+loot;
 recordMessage(message);
 if(sleeping)return message;
 $('clearFrom').textContent=stageLabel(cleared)+(isChapterBoss(cleared)?' 챕터 돌파':' 보스 격파');
 $('clearTitle').textContent=title;
 $('clearLoot').textContent=loot;
 $('clearGoldRow').hidden=s.campaignComplete;
 $('clearGold').textContent=s.campaignComplete?'':'+'+goldIncrease(cleared)+'%';
 $('clearMetalRow').hidden=before.metal===after.metal;
 $('clearMetal').textContent=before.metal+' → '+after.metal;
 $('clearSkillRow').hidden=before.shards===after.shards;
 $('clearSkill').textContent=before.shards+' → '+after.shards;
 $('clearDailyRow').hidden=oldDaily===newDaily;
 $('clearDaily').textContent=oldDaily+' → '+newDaily;
 $('clearNext').hidden=!isChapterBoss(cleared);
 $('clearNext').textContent=s.campaignComplete?'마지막 거리를 사냥하거나 콘텐츠에서 승급하세요.':
  chapterStreet().elite+' 등장 · 던전 제련석 보너스 '+dungeonForgeClaimsLeft()+'회 남음';
 $('chapterClear').hidden=false;
 clearTimeout(clearTimer);
 clearTimer=setTimeout(closeChapterClear,isChapterBoss(cleared)||cleared===1?8500:3500);
 return message;
}
$('clearForge').onclick=()=>{closeChapterClear();openForge()};
$('clearHunt').onclick=closeChapterClear;
function resetDaily(){
 grantDailyStones();
 const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
 if(rpg.raidDay!==day){rpg.raidDay=day;rpg.raidUsed=0;rpg.raidExtra=0}
 const now=Date.now(),units=Math.floor((now-rpg.ticketAt)/ticketInterval);
 if(units>0){
  rpg.tickets=Math.min(ticketCapacity,rpg.tickets+units);
  rpg.ticketAt+=units*ticketInterval;
 }
 if(rpg.tickets>=ticketCapacity)rpg.ticketAt=now;
}
function tickEconomy(dt){
 if(rpg.auto)rpg.training+=dt*trainingRate();
 saveClock+=dt;menuClock+=dt;
 if(!field?.practice)runAutoUpgrade(dt);
 updateFieldGuide(dt);
 if(menuClock>=1){
  menuClock=0;resetDaily();
  if(contentWindow.open&&(contentMode!=='dungeon'||field||dungeonNeedsRefresh()))renderContent();
  if(trainingWindow.open){
   updateTrainingReadout();
   if(trainingPages[trainTab].name==='기구')updateMachineReadout();
  }
  if(skillBook.open)updateBookSkillReadouts();
  if(forge.open)updateForgeBalance();
  if(shop.open)refreshShop();
  if(bag.open||forge.open||shop.open||resultWindow.open)refreshGearReadouts();
 }
 if(saveClock>=5){saveClock=0;save()}
}

// Generated skill icons: family colour frame (square for actives, octagon for passives) and a glyph per action or effect.
const skillIconCache=[];
function skillIcon(id){
 const skill=skillData[id],art=assets['skill-'+skill.key];
 if(art)return art;
 if(skillIconCache[id])return skillIconCache[id];
 const S=96,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),col=familyColors[skill.family];
 const frame=()=>{
  g.beginPath();
  if(skill.kind==='active'){g.roundRect?g.roundRect(4,4,S-8,S-8,14):g.rect(4,4,S-8,S-8)}
  else for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4,r=S/2-3;g[i?'lineTo':'moveTo'](S/2+Math.cos(a)*r,S/2+Math.sin(a)*r)}
  g.closePath();
 };
 const bg=g.createRadialGradient(S/2,S*.42,6,S/2,S/2,S*.62);bg.addColorStop(0,col+'66');bg.addColorStop(1,'#140c1c');
 // Bridge passives carry both family colours on the frame.
 const col2=skill.family2?familyColors[skill.family2]:col,edge=g.createLinearGradient(0,0,S,0);edge.addColorStop(.45,col);edge.addColorStop(.55,col2);
 frame();g.fillStyle=bg;g.fill();g.lineWidth=skill.family2?7:5;g.strokeStyle=edge;g.stroke();
 g.save();frame();g.clip();
 g.translate(S/2,S/2);g.lineCap='round';g.lineJoin='round';g.strokeStyle='#fff';g.fillStyle='#fff';g.shadowColor=col;g.shadowBlur=10;g.lineWidth=7;
 const line=(x1,y1,x2,y2)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
 const arrow=(x1,y1,x2,y2,h=12)=>{line(x1,y1,x2,y2);const a=Math.atan2(y2-y1,x2-x1);g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-h*Math.cos(a-.5),y2-h*Math.sin(a-.5));g.lineTo(x2-h*Math.cos(a+.5),y2-h*Math.sin(a+.5));g.closePath();g.fill()};
 const fist=(x,y,r=11)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill();g.save();g.shadowBlur=0;g.strokeStyle='#140c1c';g.lineWidth=2;for(let i=-1;i<=1;i++)line(x+r*.35,y+i*r*.45,x+r*.85,y+i*r*.45);g.restore()};
 const arc=(r,a0,a1,w=8)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,r,a0,a1);g.stroke();g.lineWidth=7};
 const star=(r,n=8)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,rr=i%2?r*.45:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill()};
 const shield=(s=1)=>{g.beginPath();g.moveTo(0,-26*s);g.lineTo(22*s,-16*s);g.quadraticCurveTo(20*s,16*s,0,28*s);g.quadraticCurveTo(-20*s,16*s,-22*s,-16*s);g.closePath();g.stroke()};
 const glyph={
  jab:()=>{fist(14,0);for(const y of[-14,0,14])line(-28,y,-6,y)},
  sweep:()=>{arc(24,-2.4,1.2,9);fist(14,-20,9)},
  rush:()=>{arrow(-26,10,26,-10,16);line(-30,-8,-12,-15);line(-30,20,-8,12)},
  uppercut:()=>{arrow(0,28,0,-24,16);fist(0,-6,10)},
  counter:()=>{arrow(-24,24,22,-22);arrow(24,24,-22,-22)},
  blast:()=>{star(28,10);g.fillStyle='#140c1c';g.beginPath();g.arc(0,0,8,0,7);g.fill()},
  flurry:()=>{for(let i=0;i<5;i++)line(-28+i*4,-20+i*10,4+i*4,-24+i*10)},
  stomp:()=>{shield(.8);line(-30,26,30,26);line(-12,26,-20,16);line(12,26,20,16)},
  doubleJab:()=>{fist(14,-11,9);fist(14,13,9);line(-26,-11,-4,-11);line(-26,13,-4,13)},
  oneTwo:()=>{fist(-10,-10,9);fist(14,10,12);line(-30,10,0,10)},
  bodyBlow:()=>{g.lineWidth=4;g.beginPath();g.arc(8,0,22,0,7);g.stroke();g.beginPath();g.arc(8,0,11,0,7);g.stroke();fist(-10,0,11)},
  doubleHook:()=>{arc(22,-2.6,-.4,8);arc(22,.4,2.6,8)},
  slip:()=>{g.lineWidth=6;g.beginPath();g.moveTo(-28,-20);g.lineTo(-10,0);g.lineTo(-22,12);g.lineTo(0,28);g.stroke();arrow(2,0,28,-14)},
  guard:()=>{shield(1.1)},
  checkHook:()=>{arc(22,-2.8,.2,8);arrow(20,4,-10,22)},
  overhand:()=>{g.lineWidth=8;g.beginPath();g.arc(-4,6,24,-2.6,-.2);g.stroke();fist(20,6,11);line(-24,26,24,26)},
  shovel:()=>{g.lineWidth=8;g.beginPath();g.arc(0,-6,24,.5,2.9);g.stroke();arrow(-18,10,-26,-14,12)},
  stepIn:()=>{arrow(-28,0,10,0,14);fist(20,0,10);line(-28,-14,-14,-14);line(-28,14,-14,14)},
  dashJab:()=>{for(const [x,y] of [[-18,-16],[14,-2],[-12,16]])fist(x,y,8);g.lineWidth=4;g.beginPath();g.moveTo(-10,-16);g.lineTo(6,-2);g.lineTo(-4,16);g.stroke()},
  weave:()=>{g.lineWidth=6;g.beginPath();g.moveTo(-28,-14);g.quadraticCurveTo(-12,14,2,-10);g.stroke();arc(20,-.4,2.2,7)},
  backstep:()=>{arrow(8,14,-24,14,12);fist(16,-10,9);line(-6,-10,4,-10)},
  parry:()=>{shield(.9);g.lineWidth=6;line(-26,-24,26,24)},
  rushFinish:()=>{for(let i=0;i<4;i++)line(-26+i*3,-22+i*13,-4+i*3,-22+i*13);star(13,6)},
  corkscrew:()=>{g.lineWidth=5;g.beginPath();for(let a=0;a<12;a+=.3){const rr=4+a*1.9;g.lineTo(-6+Math.cos(a)*rr*.9,Math.sin(a)*rr*.9)}g.stroke();arrow(4,0,30,0,12)},
  pivot:()=>{arc(18,2.2,5.2,6);arrow(-4,-17,26,-17,13)},
  sidestep:()=>{arrow(10,20,-20,20,11);arc(20,-2.6,-.3,8);fist(18,-6,9)},
  shoulder:()=>{shield(.85);for(let i=0;i<3;i++){g.beginPath();g.arc(-14+i*14,2,3.5,0,7);g.fill()}},
  fullCounter:()=>{arrow(-26,22,22,-18,16);g.lineWidth=5;line(26,22,6,6);fist(-18,-16,8)},
  intercept:()=>{g.lineWidth=4;g.beginPath();g.arc(12,0,16,0,7);g.stroke();line(12,-22,12,22);line(-10,0,34,0);arrow(-30,0,2,0,12)},
  infight:()=>{fist(-18,-14,8);fist(0,2,9);fist(18,-18,10);g.lineWidth=4;g.beginPath();g.moveTo(-18,-14);g.lineTo(0,2);g.lineTo(18,-18);g.stroke()},
  champion:()=>{g.beginPath();g.moveTo(-24,14);g.lineTo(-24,-12);g.lineTo(-12,0);g.lineTo(0,-20);g.lineTo(12,0);g.lineTo(24,-12);g.lineTo(24,14);g.closePath();g.fill();g.fillRect(-24,18,48,6)},
  feint:()=>{g.globalAlpha=.45;fist(-14,-6,11);g.globalAlpha=1;fist(14,6,11);line(-6,18,26,18)}
 };
 const passiveGlyph={
  execute:()=>{g.beginPath();g.moveTo(-22,-20);g.lineTo(22,-20);g.lineTo(6,26);g.lineTo(-6,26);g.closePath();g.fill();g.fillStyle='#140c1c';g.fillRect(-12,-12,24,5)},
  reach:()=>{line(-28,10,28,10);for(const x of[-28,-10,8,28])line(x,2,x,18);arrow(-20,-12,22,-12,11)},
  dodgeHeal:()=>{g.lineWidth=6;arc(22,-2.4,-.8,6);line(0,-8,0,20);line(-14,6,14,6)},
  counterRetry:()=>{arc(18,.9,5.4,6);arrow(12,-14,20,-2,11);g.beginPath();g.arc(0,0,5,0,7);g.fill()},
  roundStart:()=>{g.lineWidth=5;g.beginPath();g.arc(0,2,20,0,7);g.stroke();g.fillRect(-4,-30,8,8);line(0,2,0,-10);line(0,2,9,8)},
  stackHit:()=>{for(let i=0;i<4;i++){g.globalAlpha=.4+.2*i;g.fillRect(-24+i*13,14-i*11,10,8+i*11)}g.globalAlpha=1},
  finisherPlus:()=>{g.font='900 30px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('×3',-2,-4);arrow(-16,22,18,22,10)},
  crowd:()=>{for(const [x,y] of [[-16,-10],[16,-10],[0,12]]){g.beginPath();g.arc(x,y-8,7,0,7);g.fill();g.fillRect(x-8,y,16,12)}},
  killRefund:()=>{arrow(-26,-10,18,-10,12);arc(14,.3,4.2,5);g.beginPath();g.arc(0,14,3,0,7);g.fill()},
  reflex:()=>{g.lineWidth=5;g.beginPath();g.ellipse(0,0,26,14,0,0,7);g.stroke();g.beginPath();g.arc(0,0,8,0,7);g.fill()},
  awakenPlus:()=>{g.beginPath();g.moveTo(0,-28);g.quadraticCurveTo(24,-4,10,24);g.quadraticCurveTo(0,10,-10,24);g.quadraticCurveTo(-24,-4,0,-28);g.fill()},
  damage:()=>{if(skill.family==='돌진'){arrow(-26,0,26,0,16);line(-8,-14,-8,14)}else{arrow(0,26,0,-26,16);line(-14,6,14,6)}},
  regen:()=>{if(skill.family==='리듬'){g.beginPath();g.moveTo(0,24);g.bezierCurveTo(-34,0,-18,-28,0,-10);g.bezierCurveTo(18,-28,34,0,0,24);g.fill()}else{line(0,-22,0,22);line(-22,0,22,0)}},
  boss:()=>{g.beginPath();g.moveTo(-26,18);g.lineTo(-26,-14);g.lineTo(-12,2);g.lineTo(0,-20);g.lineTo(12,2);g.lineTo(26,-14);g.lineTo(26,18);g.closePath();g.fill()},
  trail:()=>{g.beginPath();g.arc(14,-12,10,0,7);g.fill();for(let i=0;i<3;i++)line(4-i*6,-4+i*4,-24-i*2,18+i*2)},
  guardPlus:()=>{shield(.9);line(0,-8,0,12);line(-10,2,10,2)},
  gold:()=>{g.lineWidth=6;g.beginPath();g.arc(0,0,22,0,7);g.stroke();g.font='bold 30px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('G',0,2)},
  firstHit:()=>{g.font='900 40px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('1',0,2)},
  refund:()=>{arc(20,-.6,4.4,7);arrow(19,-8,22,6,12)},
  focus:()=>{g.lineWidth=5;g.beginPath();g.arc(0,0,20,0,7);g.stroke();line(0,-30,0,-12);line(0,12,0,30);line(-30,0,-12,0);line(12,0,30,0)},
  leech:()=>{g.beginPath();g.moveTo(0,-26);g.quadraticCurveTo(22,4,0,24);g.quadraticCurveTo(-22,4,0,-26);g.fill()},
  flurry:()=>{for(const x of[-16,0,16]){line(x-8,-12,x+4,0);line(x+4,0,x-8,12)}},
  lastHit:()=>{line(0,-26,0,6);g.beginPath();g.arc(0,20,5,0,7);g.fill()},
  followJab:()=>{for(const x of[-10,10]){line(x-10,-16,x+6,0);line(x+6,0,x-10,16)}},
  critPower:()=>star(28,5),
  openTime:()=>{g.lineWidth=6;line(-18,-24,18,-24);line(-18,24,18,24);g.beginPath();g.moveTo(-16,-22);g.lineTo(16,22);g.moveTo(16,-22);g.lineTo(-16,22);g.stroke()},
  range:()=>{g.lineWidth=5;for(const r of[8,17,26]){g.globalAlpha=1-r/40;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.globalAlpha=1},
  evadeTime:()=>{g.lineWidth=6;arc(22,-2.2,-.9,6);arc(14,-2.2,-.9,6);arrow(-6,10,24,10)},
  lightFeet:()=>{g.beginPath();g.moveTo(-14,-22);g.lineTo(6,-22);g.lineTo(6,10);g.lineTo(24,14);g.lineTo(24,22);g.lineTo(-14,22);g.closePath();g.fill();line(-30,-6,-20,-6);line(-30,8,-20,8)},
  chin:()=>{shield(.7);g.beginPath();g.arc(0,-2,8,0,7);g.fill()},
  timingCrit:()=>{g.lineWidth=5;g.beginPath();g.arc(0,0,22,0,7);g.stroke();line(0,0,0,-14);line(0,0,12,6)},
  counterReady:()=>{g.beginPath();g.moveTo(6,-28);g.lineTo(-14,4);g.lineTo(0,4);g.lineTo(-6,28);g.lineTo(16,-6);g.lineTo(2,-6);g.closePath();g.fill()},
  pace:()=>{g.lineWidth=6;g.beginPath();for(let x=-28;x<=28;x+=2)g.lineTo(x,Math.sin(x/7)*14);g.stroke()}
 };
 if(skill.family2){
  // Two linked rings, one per family, with a spark where they meet.
  g.shadowBlur=6;g.lineWidth=7;g.strokeStyle=col;g.beginPath();g.arc(-11,0,17,0,7);g.stroke();g.strokeStyle=col2;g.beginPath();g.arc(11,0,17,0,7);g.stroke();
  g.fillStyle='#fff';star(9,4);
 }else (skill.kind==='active'?glyph[skill.action]:passiveGlyph[skill.effect])?.();
 g.restore();
 return skillIconCache[id]=c.toDataURL();
}
function bookIcon(id){try{return skillIcon(id)}catch{return assets['icon-'+skillIcons[skillData[id].icon]]}}
function synergyLabel(id,links){
 const active=isActive(id);
 const count=(active?links.ofActive[id]:links.ofPassive[id])?.length||0;
 if(!count)return active?'':'배치 필요';
 if(skillData[id].family2)return links.bridged[id]?'가교 적용':'일부 적용';
 return '시너지 '+count;
}
function familyLabel(id){const skill=skillData[id];return skill.family2?skill.family+' ↔ '+skill.family2+' 가교':skill.family+(skill.sub?' · '+skill.sub:'')}
// The preview and the confirm button use this same layout, including swaps.
function placeSkill(set,id,target){
 const next=set.slice(),from=set.indexOf(id);
 if(from>=0)next[from]=set[target];
 next[target]=from===target?null:id;
 return next;
}
// Test the same layout as the drop target, including a replacement in a full deck.
function linkingSlots(id,set){
 const at=set.indexOf(id),spots=[];
 for(let j=0;j<6;j++){
  if(j===at)continue;
  if(linkCount(placeSkill(set,id,j),j)>0)spots.push(j+1);
 }
 return spots;
}
function bestSlotFor(id,set){
 let best=-1,score=-1;
 for(let j=0;j<6;j++){
  if(set[j]!=null)continue;
  const trial=set.slice();trial[j]=id;const n=linkCount(trial,j);
  if(n>score){best=j;score=n}
 }
 return best;
}
function rememberPracticeLink(before){
 if(rpg.firstLink)return;
 const previous=skillLinks(before);
 const next=currentLinks();
 const pair=next.pairs.find(({active,passive})=>
  (!skillData[passive].family2||next.bridged[passive])&&
  (!previous.ofActive[active]?.includes(passive)||(next.bridged[passive]&&!previous.bridged[passive])));
 if(pair){
  s.practiceLink={active:skillData[pair.active].key,passive:skillData[pair.passive].key};
  questEvent('link');
 }
}
function confirmPracticeLink(id){
 const practice=s.practiceLink;
 if(field||!practice||rpg.firstLink||skillBook.open)return;
 // One mastery can boost several attacks. Confirm the one that actually hits first.
 if(practice.passive!==practicePassive&&skillData[id].key!==practice.active)return;
 const links=currentLinks();
 const passive=links.ofActive[id]?.find(p=>skillData[p].key===practice.passive);
 if(passive==null||(skillData[passive].family2&&!links.bridged[passive]))return;
 rpg.firstLink=true;
 if(!rpg.tips.includes('skills'))rpg.tips.push('skills');
 delete s.practiceLink;
 trackEvent('tutorial_step',{step:'skills'});
 if(passive===practiceId){
  const bonus='피해 +'+synergyPercent(passiveValue(passive)),multiplier=resonance(id);
  announce('시너지 발동 · '+skillData[passive].name+' → '+skillData[id].name+'\n'+bonus+(multiplier>1?' · 공명 ×'+multiplier:''));
  showSkillSynergy(id,bonus,4);
 }else announce('시너지 편성 완료 · '+skillData[passive].name+' + '+skillData[id].name);
 save();
}
const bossTactics={
 champion:{skill:'oneTwo',preset:'boss',combo:'보스 공격 조합',text:'원투 스트레이트로 빈틈을 만들고 어퍼컷으로 마무리하세요. 돌진에 쓰러지면 생존 조합을 써 보세요.'},
 colossus:{skill:'bodyBlow',preset:'bossArmor',combo:'갑옷 파괴 조합',text:'갑옷이 올라오면 바디 블로로 빈틈을 만들고 어퍼컷으로 피니시를 넣으세요.'},
 pursuit:{skill:'meteorRush',preset:'pursuit',combo:'추격 조합',text:'백스텝을 메테오 러시로 따라잡으면 상대가 멈추고 2초간 빈틈이 생깁니다.'},
 counter:{skill:'crossCounter',preset:'counterBoss',combo:'강타 반격 조합',text:'크로스 카운터로 강타 준비를 끊거나 하이 가드로 피해를 줄이세요.'}
};
function bossTactic(opponent=ringBoss()){
 if(opponent.armor)return bossTactics.colossus;
 if(opponent.retreat)return bossTactics.pursuit;
 if(opponent.heavy)return bossTactics.counter;
 return bossTactics.champion;
}
function bossPatternText(opponent=ringBoss()){
 const moves=[];
 if(opponent.armor)moves.push('갑옷');
 if(opponent.charge)moves.push('돌진');
 if(opponent.retreat)moves.push('백스텝');
 if(opponent.heavy)moves.push('강타');
 return moves.join(' + ');
}
function currentBossFailure(){
 const report=s.lastBossReport;
 return report?.chapter===s.stage&&['다운','시간 초과'].includes(report.result)?report:null;
}
function bossRecommendation(report=currentBossFailure()){
 if(!report)return bossTactic();
 const opponent=ringBoss(report.chapter);
 if(opponent.heavy&&report.result==='다운'&&report.heavyHits>0)return {
  title:'강타 피격 '+report.heavyHits+'회',...bossTactics.counter
 };
 if(opponent.charge&&report.result==='다운'&&report.hit>0)return {
  title:'돌진 대응 필요',skill:'highGuard',preset:'guard',combo:'돌진 대응 조합',
  text:'하이 가드로 돌진 피해를 줄이거나 슬립 스트레이트로 피하세요.'
 };
 if(opponent.armor&&report.armorRaised>report.armorBreaks)return {
  title:'갑옷 파괴 기회를 놓침',skill:'bodyBlow',preset:'bossArmor',combo:'갑옷 파괴 조합',
  text:'바디 블로로 빈틈을 만들어 갑옷을 깨고, 어퍼컷으로 마무리하세요.'
 };
 if(report.result==='다운')return {
  title:'버티기 어려움',skill:'highGuard',preset:'guard',combo:'생존 조합',
  text:'하이 가드와 회복 호흡을 함께 편성해 공격을 버틸 시간을 확보하세요.'
 };
 if(opponent.retreat&&report.retreats>report.pursuits)return {
  title:'백스텝 추격 필요',...bossTactics.pursuit
 };
 if(opponent.armor&&report.armorBreaks>0&&!report.finishers)return {
  title:'갑옷 파괴 후 피니시 부족',skill:'uppercut',preset:'bossArmor',combo:'피니시 조합',
  text:'바디 블로가 만든 빈틈에 어퍼컷을 넣어 피니시 피해를 노리세요.'
 };
 return {title:'제한 시간 내 피해 부족',...bossTactic(opponent)};
}
function bossReportLines(report=currentBossFailure()){
 if(!report)return [];
 const opponent=ringBoss(report.chapter);
 const lines=[report.result+' · 보스 남은 체력 '+(report.remaining??100)+'%'];
 if(opponent.charge)lines.push('돌진 피격 '+(report.hit??0)+'회 · 가드 '+(report.guarded??0)+'회 · 회피 '+(report.dodged??0)+'회');
 if(opponent.armor)lines.push('갑옷 파괴 '+(report.armorBreaks??0)+' / '+(report.armorRaised??0)+'회 · 피니시 '+(report.finishers??0)+'회');
 if(opponent.retreat)lines.push('백스텝 추격 '+(report.pursuits??0)+' / '+(report.retreats??0)+'회');
 if(opponent.heavy)lines.push('강타 피격 '+(report.heavyHits??0)+'회 · 차단 '+(report.heavyStops??0)+'회 · 방어 '+(report.heavyBlocked??0)+'회');
 return lines;
}
function showBossFailure(){
 const report=currentBossFailure();
 if(!report||!canRetryBoss()||sleeping||document.hidden||document.querySelector('dialog[open]'))return false;
 const advice=bossRecommendation(report);
 showResult('보스 도전 실패',[
  stageLabel(report.chapter)+' · '+bossName(),...bossReportLines(report),advice.title+' · '+advice.text
 ],[],{ended:true,next:{label:'공략 스킬 편성 열기',open:()=>{
  if(canRetryBoss()&&currentBossFailure()===report)openSkillBook({coach:true});
 }}});
 return true;
}
function bossPanelText(){
 const entry=s.wave!==bossWave&&!s.bossWall?['거리 '+ordinaryWaves+'웨이브 돌파 → 링에서 보스와 대결']:[];
 if(s.wave<18&&bossGuide(currentGuide()))entry.push('지금은 사냥 조합을 유지하고 18웨이브부터 보스전을 준비하세요.');
 const advice=bossRecommendation();
 return [stageLabel()+' · '+bossName()+' · '+curve.bossTime+'초 안에 처치','주요 행동 · '+bossPatternText(),...entry,...bossReportLines(),
  advice.title?advice.title+' · '+advice.text:advice.text,'권장 전투력 '+fmt(recommendedBossPower())+' · 내 전투력 '+fmt(combatPower()),
  '격파 보상 · '+bossLootText()].join('\n');
}
function updateBossDebrief(){
 const button=$('bossDebrief');
 const hidden=!!field||!s.bossWall;
 if(button.hidden!==hidden)button.hidden=hidden;
 if(bossShortcut.hidden===hidden)bossShortcut.hidden=!hidden;
 if(hidden)return;
 const report=currentBossFailure();
 const label=report?'보스 실패 원인 보기 · '+report.result:'보스 공략 보기';
 if(button.title!==label){
  button.title=label;
  button.setAttribute('aria-label',label);
  button.textContent=report?'실패 원인':'공략';
 }
}
$('bossDebrief').onclick=()=>{if(!showBossFailure())openHud('boss')};
let bookBossCoach=false;
function bookRecommendation(){
 if(bookBossCoach==='raid')return {skill:'uppercut',preset:'boss',combo:'보스 조합',
  text:'돌진을 막아 만든 2초 빈틈에 어퍼컷으로 피니시 피해를 3배로 높여요.'};
 if(bookBossCoach==='dungeon')return {skill:'meteorRush',preset:'hunt',combo:'사냥 조합',
  text:'메테오 러시로 적 사이를 관통하고 폭렬 파동과 쇼크 훅으로 무리를 정리해요.'};
 if(bookBossCoach==='hunt')return {skill:'blastWave',preset:'hunt',combo:'사냥 조합',
  text:'휩쓸기로 여러 적을 한 번에 공격해요. 보스 한 명 기준인 전투력은 낮아질 수 있어요.'};
 return bossRecommendation();
}
function learningSynergy(){
 return !rpg.firstLink&&!rpg.tips.includes('skills')&&s.stage<=2;
}
function starterSlot(set,index){
 return learningSynergy()&&index>=0&&set[index]==null&&!set.includes(practiceId)&&
  linkCount(placeSkill(set,practiceId,index),index)>0;
}
function chooseUnslottedSkill(set){
 const candidate=skillData.findIndex((_,id)=>isPassive(id)===passiveView&&skillOpen(id)&&!set.includes(id));
 chosen=candidate>=0?candidate:skillData.findIndex((_,id)=>isPassive(id)===passiveView);
}
function selectBookSlot(index){
 selectedSlot=index;
 const set=equipped(),id=set[index];
 if(id!=null){chosen=id;passiveView=isPassive(id)}
 else if(starterSlot(set,index)){
  chosen=practiceId;
  passiveView=true;
 }
 else if(set.includes(chosen)||!skillOpen(chosen))chooseUnslottedSkill(set);
}
function selectPracticeSkill(){
 const set=equipped(),mastery=practiceId;
 const hasSweep=set.some(id=>id!=null&&linksWith(id,mastery));
 chosen=hasSweep?mastery:skillData.findIndex(entry=>entry.key==='shockHook');
 passiveView=isPassive(chosen);
 const current=set.indexOf(chosen);
 if(current>=0&&linkCount(set,current))return;
 // Prefer a free slot that connects. A custom deck may need to add a sweep attack first.
 let best=-1;
 for(let i=0;i<set.length;i++){
  if(i===current)continue;
  const next=placeSkill(set,chosen,i);
  const connected=linkCount(next,i);
  if((hasSweep||set.includes(mastery))&&!connected)continue;
  const score=(set[i]==null?10:0)+skillLinks(next).pairs.length;
  if(score>best){selectedSlot=i;best=score}
 }
}
function openSkillBook({coach=false,slot=null,practice=false,upgrade=false,skill=null}={}){
 bookBossCoach=coach;
 movingSlot=null;selectedSlot=null;
 const learning=learningSynergy()&&(s.wave>=3||s.level>=firstAttackTarget||starterSlot(equipped(),1));
 if(skill!=null){
  chosen=skill;passiveView=isPassive(chosen);
 }
 else if(slot!=null)selectBookSlot(slot);
 else if(coach){
  chosen=skillData.findIndex(entry=>entry.key===bookRecommendation().skill);
  passiveView=isPassive(chosen);
 }
 else if(practice||learning)selectPracticeSkill();
 else if(!equipped().includes(chosen)){
  chosen=equipped().find(id=>id!=null)??0;
  passiveView=isPassive(chosen);
 }
 renderBook(null,practice);
 if(!skillBook.open){skillBook.showModal();skillBook.scrollTop=0}
 if(upgrade&&skillUpgradeReady(chosen)){
  const level=rpg.skillLevels[chosen];
  const hint=$('bookPlacementHint');
  hint.hidden=false;
  hint.textContent=skillData[chosen].name+' Lv.'+level+' → '+(level+1)+' · 강화에 조각 '+skillUpgradePrice(chosen)+'개 사용';
  $('bookUpgrade').focus();
 }else if(slot!=null)$('bookName').focus({preventScroll:true});
 if(practice)($('bookSlots').querySelector('.practiceChoice')||$('bookAction')).focus({preventScroll:true});
}
function ensureBookControls(){
 if(!$('bookMove')){const b=document.createElement('button');b.id='bookMove';$('bookUpgrade').before(b)}
 if(!$('bookFocus')){
  const controls=Object.assign(document.createElement('div'),{className:'bookFocusControls'});
  const status=Object.assign(document.createElement('p'),{id:'bookFocusStatus'});
  status.setAttribute('aria-live','polite');
  controls.append(status,Object.assign(document.createElement('button'),{id:'bookFocus'}));
  $('bookUpgrade').closest('.bookDetail').after(controls);
 }
 if(!$('bookGuard')){const b=document.createElement('button');b.id='bookGuard';b.textContent='생존 조합';$('bookBoss').after(b)}
 if(!$('bookDps')){const p=document.createElement('p');p.id='bookDps';$('bookSlots').before(p)}
 if(!$('bookMeter')){const d=document.createElement('div');d.id='bookMeter';$('bookSynergy').after(d)}
 if(!$('bookDummy')){const b=document.createElement('button');b.id='bookDummy';b.textContent='허수아비 30초';b.onclick=()=>{skillBook.close();startEncounter('dummy')};$('bookGuard').after(b)}
 if(!$('bookExplain')){
  $('bookName').tabIndex=-1;
  const layout=Object.assign(document.createElement('h3'),{id:'bookLayoutStats'});
  skillBook.querySelector('.bookTop h3').replaceWith(layout);
  const hint=Object.assign(document.createElement('p'),{id:'bookPlacementHint',hidden:true});
  hint.setAttribute('role','status');
  const browse=Object.assign(document.createElement('button'),{id:'bookBrowse',type:'button',hidden:true});
  browse.setAttribute('aria-controls','bookGrid');
  browse.onclick=()=>{
   if(selectedSlot==null){
    selectedSlot=equipped().indexOf(chosen);
    renderBook();
   }
   $('bookTabs').scrollIntoView({block:'start'});
   $('bookTabs').children[Number(passiveView)].focus({preventScroll:true});
  };
  $('bookSlots').after(hint,browse);
  const done=Object.assign(document.createElement('button'),{
   id:'bookPracticeDone',type:'button',textContent:'전투에서 시너지 확인하기 ›',hidden:true
  });
  done.onclick=()=>skillBook.close();
  $('bookAction').closest('.skillActions').after(done);
  const synergy=Object.assign(document.createElement('section'),{id:'bookSynergyCard'});
  synergy.setAttribute('aria-labelledby','bookSynergyTitle');
  synergy.append(
   Object.assign(document.createElement('h4'),{id:'bookSynergyTitle',textContent:'시너지 효과'}),
   Object.assign(document.createElement('div'),{id:'bookLinks'})
  );
  $('bookMove').closest('.skillActions').before($('bookEffect'),synergy,$('bookComparison'));
  const details=Object.assign(document.createElement('details'),{id:'bookExplain'});
  const summary=Object.assign(document.createElement('summary'),{textContent:'편성 규칙 · 전투 기록'});
  const body=Object.assign(document.createElement('div'),{className:'bookExplainBody'});
  const powerHelp=Object.assign(document.createElement('p'),{textContent:'전투력은 보스 1명에게 줄 초당 예상 피해입니다. 회복·방어·골드와 공격 범위는 포함하지 않습니다.'});
  body.append(powerHelp,...['bookScaling','bookSynergy','bookMeter'].map($));
  details.append(summary,body);
  $('bookFocus').closest('.bookFocusControls').after(details);
 }
}
function skillUpgradePrice(id){return 4+rpg.skillLevels[id]*2}
function skillLevelCapped(id){return isPassive(id)&&rpg.skillLevels[id]>=passiveCap}
function skillUpgradeReady(id){return skillOpen(id)&&!skillLevelCapped(id)&&rpg.shards[id]>=skillUpgradePrice(id)}
function addSkillUpgradeBadge(button,id,slotLabel){
 const badge=Object.assign(document.createElement('span'),{className:'skillUpgradeBadge',textContent:slotLabel?'↑':'강화 가능',hidden:true});
 if(slotLabel)badge.setAttribute('aria-hidden','true');
 button.append(badge);
 bookSkillReadouts.push(()=>{
  const ready=skillUpgradeReady(id);
  if(badge.hidden===!ready)return;
  badge.hidden=!ready;
  if(slotLabel)button.setAttribute('aria-label',slotLabel+(ready?' · 강화 가능':''));
 });
}
function updateBookSkillReadouts(){
 for(const update of bookSkillReadouts)update();
 const info=skillData[chosen],slot=equipped().indexOf(chosen),open=skillOpen(chosen);
 const price=skillUpgradePrice(chosen),capped=skillLevelCapped(chosen),shards=rpg.shards[chosen],missing=Math.max(0,price-shards);
 const status=open?(slot>=0?'장착 '+(slot+1)+'번':'미장착')+' · 조각 '+fmt(shards)+(capped?'개':' / '+fmt(price)+'개'):
  (info.job?info.job+'차 전직':stageLabel(info.chapter)+' 진입')+' 시 개방';
 const unlock=$('bookUnlock'),upgrade=$('bookUpgrade');
 const action=!open?'강화 잠김':capped?'최대 레벨':missing?'조각 '+fmt(missing)+' 부족':'강화 · 조각 '+fmt(price);
 if(unlock.textContent!==status)unlock.textContent=status;
 if(upgrade.textContent!==action)upgrade.textContent=action;
 upgrade.disabled=!skillUpgradeReady(chosen);
}
function passiveSynergyCopy(id){
 const skill=skillData[id],bonus=' +'+synergyPercent(passiveValue(id));
 if(skill.effect==='damage')return {effect:(skill.key==='dashInstinct'?'직접 타격 피해':skill.family+' 피해')+bonus};
 if(skill.effect==='gold')return {effect:'골드'+bonus,condition:'연결된 스킬로 일반 몬스터를 처치하면 적용'};
 if(skill.effect==='boss')return {effect:'보스 피해'+bonus,condition:'연결된 스킬이 보스에게 적중하면 적용'};
 return {effect:skillText(id,{explainBridge:false})};
}
function linkedEffect(id,links){
 if(skillData[id].family2&&!links.bridged[id]){
  return {effect:'피해 +'+synergyPercent(passiveAmount(id,'half')),condition:'가교가 완성되기 전까지 적용'};
 }
 return passiveSynergyCopy(id);
}
function bookSynergyEffect(effect,condition){
 const body=Object.assign(document.createElement('div'),{className:'bookSynergyResult'});
 const value=Object.assign(document.createElement('p'),{className:'bookSynergyValue'});
 const words=effect.split(/([+−-]\d+(?:\.\d+)?%p?|×\d+(?:\.\d+)?|\d+(?:\.\d+)?(?:%p?|초))/);
 words.forEach((word,index)=>value.append(index%2?Object.assign(document.createElement('strong'),{textContent:word}):word));
 body.append(value);
 if(condition)body.append(Object.assign(document.createElement('p'),{className:'bookSynergyNote',textContent:condition}));
 return body;
}
function renderBookSynergy(id,links,partners,placement,lessonSet){
 const panel=$('bookLinks'),skill=skillData[id];
 const note=text=>Object.assign(document.createElement('p'),{className:'bookSynergyNote',textContent:text});
 const bridgeCondition=passive=>'서로 다른 '+passive.family+' 액티브와 '+passive.family2+' 액티브에 모두 연결하면 가교 효과가 발동합니다.';
 panel.replaceChildren();
 if(!skillOpen(id)){
  panel.append(note('스킬을 해금하면 시너지에 사용할 수 있습니다.'));
  return;
 }
 if(isActive(id)){
  if(!partners.length){
   panel.append(note('상하좌우에 같은 계열('+familyLabel(id)+')의 패시브를 배치하세요.'));
   return;
  }
  const resonance=resonanceOf(partners.length);
  if(resonance>1&&skill.power>0)panel.append(bookSynergyEffect('공명 ×'+resonance,'이 스킬의 피해가 '+resonance+'배로 증가'));
  const list=Object.assign(document.createElement('ul'),{className:'bookSynergyEffects'});
  for(const passiveId of partners){
   const passive=skillData[passiveId];
   const partial=passive.family2&&!links.bridged[passiveId];
   const copy=linkedEffect(passiveId,links);
   const row=Object.assign(document.createElement('li'),{className:'bookSynergyEntry'});
   const name=Object.assign(document.createElement('b'),{className:'bookSynergySkill',textContent:passive.name});
   row.append(Object.assign(document.createElement('img'),{src:bookIcon(passiveId),alt:''}),name,bookSynergyEffect(copy.effect,partial?bridgeCondition(passive):copy.condition));
   list.append(row);
  }
  panel.append(list);
  return;
 }
 const incomplete=skill.family2&&!links.bridged[id];
 const copy=passiveSynergyCopy(id);
 if(!partners.length){
  const targets=placement.map(slot=>slot+'번').join(', ');
  panel.append(note(targets?targets+' 칸에 놓으면 연결됩니다.':skill.family+' 액티브를 상하좌우에 배치하세요.'));
  panel.append(note((incomplete?'가교 완성 시':'연결 시')+' · '+copy.effect+(copy.condition?' · '+copy.condition:'')));
  if(incomplete)panel.append(note(bridgeCondition(skill)));
  return;
 }
 if(incomplete){
  panel.append(bookSynergyEffect('피해 +'+synergyPercent(passiveAmount(id,'half')),'가교가 완성되기 전까지 적용'));
  panel.append(note(bridgeCondition(skill)),bookSynergyEffect('가교 완성 시',copy.effect));
 }else{
  panel.append(bookSynergyEffect(copy.effect,copy.condition));
 }
 const targets=Object.assign(document.createElement('div'),{className:'bookSynergyTargets'});
 const list=Object.assign(document.createElement('ul'),{className:'bookSynergyTargetList'});
 for(const activeId of partners){
  const target=document.createElement('li');
  target.append(Object.assign(document.createElement('img'),{src:bookIcon(activeId),alt:''}));
  if(lessonSet)target.append(Object.assign(document.createElement('b'),{textContent:(lessonSet.indexOf(activeId)+1)+'번'}));
  target.append(skillData[activeId].name);
  list.append(target);
 }
 if(!lessonSet)targets.append(note('시너지 적용 대상'));
 targets.append(list);
 panel.append(targets);
 if(lessonSet){
  const resonant=partners.filter(active=>resonanceCount(links,active)>1);
  if(resonant.length){
   const amounts=new Set(resonant.map(active=>resonanceCount(links,active)));
   if(amounts.size===1&&resonant.length===partners.length){
    const count=resonanceCount(links,resonant[0]);
    panel.append(note('한 스킬에 패시브 '+count+'개를 연결하면 공명으로 피해가 '+resonanceOf(count)+'배가 돼요.'));
   }else{
    panel.append(note('공명 효과 · '+resonant.map(active=>skillData[active].name+' 피해 ×'+resonanceOf(resonanceCount(links,active))).join(', ')));
   }
  }
  return;
 }
 if(placement.length)panel.append(note('연결 가능한 칸 · '+placement.join(', ')+'번'));
}
function renderBookComparison(before,after,label,expanded,applied){
 const panel=$('bookComparison'),rows=$('bookChanges');
 panel.hidden=false;
 panel.open=expanded;
 $('bookChangeLabel').textContent=label;
 const oldLinks=skillLinks(before),newLinks=skillLinks(after);
 const oldCount=oldLinks.pairs.length,newCount=newLinks.pairs.length;
 const count=$('bookLinkCount');
 count.textContent=oldCount===newCount?'시너지 '+newCount+'개 유지':'시너지 '+oldCount+' → '+newCount+'개';
 count.className=newCount===oldCount?'':newCount>oldCount?'gain':'loss';
 const refreshPower=()=>{
  const oldDps=Math.round(estimatedDps(before)),newDps=Math.round(estimatedDps(after));
  const stats=$('bookChangeStats'),delta=newDps-oldDps;
  const change=delta?' → '+fmt(newDps)+' ('+(delta>0?'+':'')+fmt(delta)+')':' 유지';
  const text='전투력 '+fmt(oldDps)+change;
  if(stats.textContent!==text)stats.textContent=text;
  stats.className=delta===0?'':delta>0?'gain':'loss';
 };
 // Completed changes are receipts. Pending previews follow live attack and equipment changes.
 if(applied)refreshPower();
 else bookSkillReadouts.push(refreshPower);
 rows.replaceChildren();
 function addChange(gain,name,copy,tag=gain?'추가':'해제'){
  const row=document.createElement('div');
  row.className=gain?'gain':'loss';
  const kind=Object.assign(document.createElement('b'),{textContent:tag});
  row.append(kind,Object.assign(document.createElement('span'),{textContent:name}),bookSynergyEffect(copy.effect,copy.condition));
  rows.append(row);
 }
 // Group by passive so two connected attacks share one effect description.
 function changedPairs(links,other,gain){
  for(const [id,targets] of Object.entries(links.ofPassive)){
   const bridgeChanged=links.bridged[id]!==other.bridged[id];
   const changed=targets.filter(active=>bridgeChanged||!other.ofPassive[id]?.includes(active));
   if(!changed.length)continue;
   const names=changed.map(active=>skillData[active].name).join(', ');
   const copy=linkedEffect(id,links);
   if(!gain){
    copy.effect+=' 효과 사라짐';
    if(!other.ofPassive[id]?.length&&after.includes(Number(id)))copy.condition=skillData[id].name+'의 연결이 모두 끊깁니다.';
   }
   addChange(gain,skillData[id].name+' + '+names,copy);
  }
 }
 changedPairs(newLinks,oldLinks,true);
 changedPairs(oldLinks,newLinks,false);
 const resonanceChanges=new Map();
 for(const id of new Set([...before,...after])){
  if(!isActive(id)||!skillData[id].power)continue;
  const from=resonanceOf(resonanceCount(oldLinks,id)),to=resonanceOf(resonanceCount(newLinks,id));
  if(from===to)continue;
  const effect='공명 피해 ×'+from+' → ×'+to;
  if(!resonanceChanges.has(effect))resonanceChanges.set(effect,{gain:to>from,names:[]});
  resonanceChanges.get(effect).names.push(skillData[id].name);
 }
 for(const [effect,{gain,names}] of resonanceChanges){
  addChange(gain,names.join(', '),{effect},gain?'상승':'감소');
 }
 if(!rows.childElementCount)rows.textContent='시너지 변화 없음';
}
function renderBook(applied=null,guidePlacement=false){
 ensureBookControls();
 $('bookBossCoach').hidden=!bookBossCoach;
 if(bookBossCoach){
  const advice=bookRecommendation(),encounter=isDungeonMode(bookBossCoach);
  $('bookBossName').textContent=encounter?combatModeLabels[bookBossCoach][0]+' '+dungeonSelection[bookBossCoach]+'단계':stageLabel()+' · '+(bookBossCoach==='hunt'?'일반 웨이브':bossName());
  $('bookBossHint').textContent=advice.title?advice.title+' · '+advice.text:advice.text;
  const apply=$('bookBossApply');
  const presetActive=usingTemplate(advice.preset);
  apply.hidden=!advice.preset;
  apply.textContent=presetActive?'추천 조합 적용됨':advice.combo?advice.combo+' 적용':'';
  apply.disabled=presetActive;
  apply.onclick=()=>applyTemplate(advice.preset);
  $('bookBossRetry').hidden=encounter?!!field:bookBossCoach==='hunt'||!canRetryBoss();
  $('bookBossRetry').textContent=encounter?'던전으로 돌아가기':'같은 보스 재도전';
 }
 const info=skillData[chosen],set=equipped(),open=skillOpen(chosen),slot=set.indexOf(chosen),worn=slot>=0;
 const links=skillLinks(set),count=set.filter(id=>id!=null).length;
 const placement=isPassive(chosen)&&open?linkingSlots(chosen,set):[];
 const showPlacement=!worn||movingSlot===slot;
 const target=selectedSlot??(worn?slot:bestSlotFor(chosen,set));
 const remove=worn&&target===slot;
 const occupied=target>=0&&set[target]!=null;
 const verb=remove?'해제':worn?(occupied?'교환':'이동'):(occupied?'교체':'장착');
 const needsSlot=open&&target<0;
 const next=!open||needsSlot||movingSlot!=null?null:placeSkill(set,chosen,target);
 const preview=!applied&&next&&!remove;
 const shownLinks=preview?skillLinks(next):links;
 const shownPartners=(isActive(chosen)?shownLinks.ofActive[chosen]:shownLinks.ofPassive[chosen])||[];
 const inactive=open&&isPassive(chosen)&&!shownPartners.length;
 // Let the player try the real slot before committing. Preview and receipt share the combat links.
 const teaching=s.handTutorial&&!bookBossCoach&&chosen===practiceId&&shownPartners.length&&
  (applied?.firstPractice||preview&&starterSlot(set,target)&&tutorialStep(questRows('guide'))===2);
 const pickSlot=teaching&&guidePlacement;
 if(teaching)skillBook.dataset.lesson=applied?'equipped':pickSlot?'place':'preview';
 else delete skillBook.dataset.lesson;
 $('bookSlots').replaceChildren();$('bookGrid').replaceChildren();
 bookSkillReadouts.length=0;
 for(let i=0;i<6;i++){
  const id=set[i],b=document.createElement('button');b.className='slotCell';
  b.innerHTML='<span class="slotNo">'+(i+1)+'</span>';
  if(id==null){b.insertAdjacentHTML('beforeend','<small>빈칸</small>');b.classList.add('empty')}
  else{
   b.insertAdjacentHTML('beforeend','<img alt=""><small></small><em></em>');
   b.querySelector('img').src=bookIcon(id);b.querySelector('small').textContent=skillData[id].name;
   const status=synergyLabel(id,links);
   b.querySelector('em').textContent=status||(isActive(id)?'액티브':'패시브');
   if(isActive(id)&&resonanceCount(links,id)>=2)b.classList.add('resonant');
   b.style.setProperty('--family',familyColors[skillData[id].family]);
   if(isPassive(id)&&!links.ofPassive[id]?.length)b.classList.add('need');
   if(id===chosen)b.classList.add('chosen');
  }
  const related=shownPartners.includes(preview?next[i]:id);
  const available=showPlacement&&placement.includes(i+1)&&(!teaching||i===target);
  if(teaching&&id!=null&&!related)b.querySelector('em').textContent=isActive(id)?skillData[id].family:'패시브';
  if(related&&isPassive(chosen)&&(!preview||id===next[i])){
   b.querySelector('em').textContent=preview?'적용 대상':'적용 중';
  }
  if(teaching&&i===target&&!applied){
   b.classList.add(pickSlot?'practiceChoice':'practicePreview');
   b.querySelector('small').textContent=pickSlot?'빈칸 선택':'장착 예정';
  }
  b.classList.toggle('synergyPartner',related);
  b.classList.toggle('synergyPlacement',available);
  if(i===selectedSlot)b.classList.add('selected');
  if(i===movingSlot)b.classList.add('moving');
  const slotStatus=b.querySelector('em')?.textContent;
  const label=(i+1)+'번 칸 · '+(id==null?'빈칸':skillData[id].name+' · '+slotStatus)+
   (related?' · 선택한 스킬과 연결':'')+(available?' · 배치하면 연결':'');
  b.setAttribute('aria-label',label);
  if(id!=null)addSkillUpgradeBadge(b,id,label);
  b.setAttribute('aria-pressed',String(i===selectedSlot||i===movingSlot||(id!=null&&id===chosen)));
  b.onclick=()=>{
   if(pickSlot&&i===target)selectBookSlot(i);
   else if(movingSlot!=null){
    selectedSlot=i===movingSlot?null:i;
    movingSlot=null;
   }
   else if(needsSlot||(!worn&&available&&inactive))selectedSlot=i;
   else if(id==null&&selectedSlot===i)selectedSlot=null;
   else selectBookSlot(i);
   renderBook();
  };
  $('bookSlots').append(b);
 }
 $('bookTitle').textContent=teaching?'스킬 시너지':'스킬 편성';
 $('bookLayoutStats').textContent='편성 '+(s.skillSet+1)+' · 장착 '+count+'/6 · 시너지 '+links.pairs.length;
 const hint=$('bookPlacementHint');
 $('bookPracticeDone').hidden=!applied?.firstPractice;
 const browse=$('bookBrowse');
 browse.hidden=!remove||movingSlot!=null||!!applied;
 browse.textContent=(target+1)+'번 '+info.name+' · 교체할 스킬 보기 ↓';
 hint.textContent=movingSlot!=null?(movingSlot+1)+'번 스킬을 옮길 칸을 선택하세요.':needsSlot?'위에서 교체할 칸을 선택하세요.':'';
 if(preview&&selectedSlot!=null){
  hint.textContent=(target+1)+'번 '+(occupied?skillData[set[target]].name:'빈칸')+' · '+info.name+' '+verb+' 예정';
  if(info.key===practicePassive&&starterSlot(set,target))hint.textContent=(target+1)+'번 빈칸 추천 · '+info.name+'으로 휩쓸기 강화';
 }
 if(teaching){
  hint.textContent=pickSlot?'패시브는 직접 공격하지 않고 상하좌우에 있는 같은 계열의 액티브를 강화해요.':
   applied?(slot+1)+'번에 '+info.name+' 장착 완료 · 전투에서 자동 적용':
    (target+1)+'번 빈칸 · 상하좌우의 '+info.family+' 액티브만 강해져요. 대각선은 연결되지 않아요.';
 }
 hint.hidden=!hint.textContent;
 const dps=Object.assign(document.createElement('b'));
 $('bookDps').replaceChildren('전투력 ',dps,' · 보스 1인 기준 · 권장 '+fmt(recommendedBossPower()));
 bookSkillReadouts.push(()=>{
  const text=fmt(Math.round(estimatedDps(set)));
  if(dps.textContent!==text)dps.textContent=text;
 });
 $('bookIcon').src=bookIcon(chosen);$('bookName').textContent=info.name+' Lv.'+rpg.skillLevels[chosen];
 $('bookKind').textContent=(isActive(chosen)?'액티브 · ':'패시브 · ')+familyLabel(chosen);
 $('bookIcon').style.setProperty('--family',familyColors[info.family]);
 const effect=$('bookEffect');
 effect.hidden=open&&isPassive(chosen);
 effect.textContent=skillText(chosen)+(isActive(chosen)?' 쿨타임 '+skillCooldown(chosen).toFixed(1)+'초.':'');
 const action=$('bookAction');
 action.removeAttribute('aria-describedby');
 $('bookPracticeDone').removeAttribute('aria-describedby');
 action.textContent=!open?'잠김':needsSlot?'교체 칸 선택':remove?'장착 해제':(target+1)+'번 '+verb;
 if(teaching&&preview)action.textContent=(target+1)+'번에 '+info.name+' 장착';
 action.disabled=!!pickSlot||!open||needsSlot||movingSlot!=null;
 action.classList.toggle('bookApplySkill',!remove&&!action.disabled);
 action.classList.toggle('noBenefit',!!(preview&&inactive));
 const setupSweep=info.key==='shockHook'&&!set.some(id=>isActive(id)&&isFam(skillData[id],'휩쓸기'));
 action.dataset.practice=String(!!(preview&&!worn&&(setupSweep||shownPartners.length&&info.key===practicePassive)));
 const label=(target+1)+'번 '+verb;
 $('bookComparison').hidden=true;
 if(applied)renderBookComparison(applied.before,set,applied.label,true,true);
 else if(next){
  const replace=occupied&&!remove?skillData[set[target]].name+' → '+info.name:'';
  renderBookComparison(set,next,remove?'장착 해제 시 변화':label+' 시'+(replace?' · '+replace:''),!remove);
 }
 action.onclick=()=>{
  if(action.disabled)return;
  s.skillSets[s.skillSet]=next;
  rememberPracticeLink(set);
  selectedSlot=null;movingSlot=null;
  const firstPractice=learningSynergy()&&!!s.practiceLink&&shownPartners.length>0;
  if(s.handTutorial&&firstPractice)s.handTutorial.skill=true;
  save();renderBook({before:set,label:label+' 완료 · '+info.name,firstPractice});
 };
 const move=$('bookMove');
 move.textContent=movingSlot!=null?'이동 취소':'위치 이동';move.disabled=!worn;
 move.onclick=()=>{if(!worn)return;selectedSlot=null;movingSlot=movingSlot!=null?null:slot;renderBook()};
 $('bookUpgrade').onclick=()=>{
  if(!skillUpgradeReady(chosen))return;
  const level=rpg.skillLevels[chosen],oldPower=combatPower();
  rpg.shards[chosen]-=skillUpgradePrice(chosen);
  rpg.skillLevels[chosen]++;
  trackEvent('skill_upgrade',{skill:info.key,level:rpg.skillLevels[chosen]});
  save();
  renderBook();
  const power=combatPower();
  hint.hidden=false;
  hint.textContent=info.name+' Lv.'+level+' → '+(level+1)+(power!==oldPower?' · 전투력 '+fmt(oldPower)+' → '+fmt(power):' · 강화 완료');
  hint.scrollIntoView({block:'nearest'});
 };
 const focus=focusedSkill(),focusButton=$('bookFocus');
 $('bookFocusStatus').textContent=focus===null?'사냥에서 얻는 스킬 조각을 '+shardFocusPercent+'% 확률로 이 스킬에 배정합니다.':
  '사냥 중 스킬 조각 '+shardFocusPercent+'% 우선 배정 · '+skillData[focus].name;
 focusButton.textContent=focus===chosen?'우선 배정 해제':'조각 우선 배정';
 focusButton.disabled=!open;
 focusButton.onclick=()=>{
  if(!skillOpen(chosen))return;
  rpg.shardFocus=focusedSkill()===chosen?null:skillData[chosen].key;
  save();renderBook();
 };
 const card=$('bookSynergyCard');
 card.hidden=!teaching&&!inactive&&!!((preview&&!worn&&shownPartners.length)||(applied&&worn&&$('bookChanges').childElementCount));
 card.classList.toggle('inactive',inactive);
 $('bookSynergyTitle').textContent=inactive?(worn||preview?'이 칸에서는 효과 없음':'연결할 스킬 필요'):
  preview?(shownPartners.length?'변경 후 시너지':'이 칸에서 연결되는 시너지 없음'):worn?'현재 시너지':'시너지 효과';
 if(teaching){
  $('bookSynergyTitle').textContent=(applied?'시너지 적용 완료':'시너지 적용 대상')+' '+shownPartners.length+'개';
  $('bookComparison').open=false;
  $('bookChangeLabel').textContent='전투력과 시너지 변화';
 }
 renderBookSynergy(chosen,shownLinks,shownPartners,showPlacement||inactive?placement:[],teaching?(preview?next:set):null);
 $('bookScaling').textContent=isActive(chosen)?'현재 피해 ×'+fmtMul(skillLevelScale(chosen))+' · 레벨마다 ×1.1, 상한 없음 · 이펙트 '+['기본','청광(Lv.10)','자광(Lv.20)','금광(Lv.30)'][skillTier(chosen)]+' 단계':
  '기본 효과의 '+(100+(Math.min(rpg.skillLevels[chosen],passiveCap)-1)*8)+'% 적용 · 레벨마다 +8%p, Lv.'+passiveCap+' 상한';
 const loose=set.filter(id=>id!=null&&isPassive(id)&&!(links.ofPassive[id]||[]).length).map(id=>skillData[id].name);
 $('bookSynergy').textContent='같은 계열의 액티브와 패시브를 상하좌우로 붙이면 연결됩니다. 패시브 2개를 연결하면 공명 ×2, 가운데 칸에서 3개를 연결하면 ×3입니다. 가교 패시브는 두 계열에 모두 닿아야 작동합니다. 빈틈에 강타를 쓰면 피니시 ×3, 돌진 표식을 휩쓸기로 터뜨리면 주변에 피해의 60%를 줍니다.'+(loose.length?' 연결 필요 · '+loose.join(', ')+'.':'');
 const lines=meterLines(meter,5);
 $('bookMeter').textContent=(lines.length?'최근 전투 스킬별 피해\n'+lines.join('\n')+'\n':'')+'최고 한 방 '+dmgFmt(rpg.bestHit||0)+' · 최고 콤보 '+(rpg.bestCombo||0)+' · 허수아비 최고 초당 '+dmgFmt(rpg.dummyBest||0);
 skillData.forEach((skill,id)=>{
  if(isPassive(id)!==passiveView)return;
  const linkable=selectedSlot!=null&&!set.includes(id)&&skillOpen(id)&&linkCount(placeSkill(set,id,selectedSlot),selectedSlot)>0;
  const b=document.createElement('button');b.className='bookCard'+(linkable?' linkable':'');b.setAttribute('aria-pressed',chosen===id);
  b.style.setProperty('--family',familyColors[skill.family]);
  b.innerHTML='<img alt=""><b class="family"></b><span></span><small></small>';b.firstChild.src=bookIcon(id);
  if(set.includes(id)||linkable)b.append(Object.assign(document.createElement('em'),{className:'bookWorn',textContent:linkable?'시너지':'장착'}));
  if(focus===id)b.append(Object.assign(document.createElement('em'),{className:'bookPriority',textContent:'우선',title:'조각 우선 배정'}));
  b.querySelector('.family').textContent=skill.family2?skill.family+'↔'+skill.family2:skill.family+(skill.sub?'·'+skill.sub:'');b.querySelector('span').textContent=skill.name;
  const meta=b.querySelector('small');
  bookSkillReadouts.push(()=>{
   const unlocked=skillOpen(id);
   const detail=unlocked?'Lv.'+rpg.skillLevels[id]+' · 조각\u00a0'+fmt(rpg.shards[id]):
    '🔒 '+(skill.job?skill.job+'차 전직':stageLabel(skill.chapter)+' 진입');
   b.classList.toggle('locked',!unlocked);
   if(meta.textContent!==detail)meta.textContent=detail;
  });
  addSkillUpgradeBadge(b,id);
  b.onclick=()=>{
   chosen=id;movingSlot=null;renderBook();
   const name=$('bookName');
   name.closest('.bookDetail').scrollIntoView({block:'nearest'});
   name.focus({preventScroll:true});
  };
  $('bookGrid').append(b);
 });
 updateBookSkillReadouts();
 [...$('bookTabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i<2?Number(passiveView)===i:s.skillSet===i-2));
 if(teaching){
  skillBook.scrollTop=0;
  const control=pickSlot?$('bookSlots').children[target]:applied?$('bookPracticeDone'):action;
  control.setAttribute('aria-describedby','bookPlacementHint bookSynergyCard');
  if(skillBook.open)control.focus({preventScroll:true});
 }else if(applied&&skillBook.open)$('bookComparison').scrollIntoView({block:'nearest'});
}
['액티브','패시브','편성 1','편성 2','편성 3'].forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;
 b.onclick=()=>{
  movingSlot=null;
  if(i<2){
   passiveView=Boolean(i);
   if(selectedSlot!=null)chooseUnslottedSkill(equipped());
   else chosen=skillData.findIndex((_,id)=>isPassive(id)===passiveView);
  }else{
   const before=equipped();
   selectedSlot=null;s.skillSet=i-2;save();
   renderBook({before,label:label+' 적용 완료'});return;
  }
  renderBook();
 };
 $('bookTabs').append(b);
});
$('bookClose').onclick=()=>skillBook.close();
$('bookBossRetry').onclick=()=>{
 if(isDungeonMode(bookBossCoach)){
  skillBook.close();openDungeonTier(bookBossCoach,dungeonSelection[bookBossCoach]);
 }else if(canRetryBoss()){skillBook.close();challengeBoss()}
};
function applyTemplate(name){
 const before=equipped();
 s.skillSets[s.skillSet]=templateDeck(name);
 movingSlot=null;selectedSlot=null;
 save();renderBook({before,label:'추천 조합 적용 완료'});
}
$('bookHunt').onclick=()=>applyTemplate('hunt');
$('bookBoss').onclick=()=>applyTemplate(bookBossCoach==='raid'?'boss':bossTactic().preset);
ensureBookControls();$('bookGuard').onclick=()=>applyTemplate('guard');
let shownPower=0;
$('skills').before($('combatStates'));
$('skills').onclick=event=>{if(event.target===$('skills'))openSkillBook()};
const bossShortcut=document.querySelector('.rail [data-action=boss]');
bossShortcut.after($('bossDebrief'));
skillBook.querySelector('.bookTop').after($('bookBossCoach'));
updateBossDebrief();
// Keep one actionable goal near the player's thumb. Opening it never spends currency.
const guide=$('fieldGuide');
$('combatStates').after(guide);
let guideClock=0,activeGoal=null;
const openCoach=()=>openSkillBook({coach:true});
const openPractice=()=>openSkillBook({practice:true});
const openMaterials=()=>openDungeonTier('dungeon',1);
const firstAttackTarget=6;
// The hand follows the actual controls, never an overlay that intercepts a tap.
const tutorialHand=$('tutorialHand'),tutorialBar=$('tutorialBar');
const tutorialFocus=$('tutorialFocus'),tutorialTip=$('tutorialTip');
const questWindow=$('questWindow');
const questLessons=['','공격 훈련','스킬 시너지','재료 던전','장비 제작','장비 장착','퀘스트 보상'];
const rewardLesson=questLessons.length-1;
function introRows(rows=questRows('guide')){return rows.slice(0,rewardLesson-1)}
function introPaid(rows){return introRows(rows).every(row=>row.claimed)}
let tutorialTarget=null;
function tutorialGear(){
 const lesson=s.handTutorial;
 if(!lesson||lesson.equipped)return null;
 const item=catalog[lesson.gear];
 return item&&item.value>power(item.slot)?item:null;
}
function tutorialStep(rows){
 const pending=introRows(rows).findIndex(q=>!q.claimed&&!q.ready);
 return pending<0?rewardLesson:pending+1;
}
function clearTutorialPointer(){
 tutorialTarget?.classList.remove('tutorialTarget');
 tutorialTarget=null;
 tutorialFocus.hidden=true;
 tutorialBar.hidden=true;
}
function finishTutorial(skipped){
 if(!s.handTutorial)return;
 delete s.handTutorial;
 clearTutorialPointer();
 tutorialBar.remove();
 tutorialFocus.remove();
 if(skillBook.open&&skillBook.dataset.lesson)renderBook();
 if(bag.open)updateBag();
 trackEvent('tutorial_step',{step:skipped?'skip':'complete'});
 save();
 updateFieldGuide(1);
}
$('tutorialSkip').onclick=()=>finishTutorial(true);
function tutorialControl(dialog,step){
 if(!dialog){
  if(paused)return $('pause');
  if(step===rewardLesson&&!introPaid())return $('questOpen');
  return $('guideTarget');
 }
 if(dialog===questWindow){
  if(questTab!=='guide')return $('questGuide');
  if(step===rewardLesson&&!introPaid())return $('questClaimAll');
  return $('questGo')||$('questClose');
 }
 if(dialog===trainingWindow){
  if(step!==1)return $('trainingNext')||$('trainExit');
  if(trainTab!==0)return $('trainNav').firstElementChild;
  if(trainCount!==1)return $('trainAmounts').firstElementChild;
  return $('trainRows').querySelector('[data-stat=level] button');
 }
 if(dialog===skillBook){
  if(!$('bookPracticeDone').hidden)return $('bookPracticeDone');
  if(step!==2)return $('bookClose');
  if(skillBook.dataset.lesson==='place')return $('bookSlots').querySelector('.practiceChoice');
  if($('bookAction').dataset.practice==='true')return $('bookAction');
  // Selecting an equipped skill can turn the same button into "unequip".
  const empty=equipped().findIndex((_,i)=>starterSlot(equipped(),i));
  return empty<0?$('bookClose'):$('bookSlots').children[empty];
 }
 if(dialog===contentWindow){
  if(activeGoal?.target==='던전'&&$('materialDungeonEntry'))return $('materialDungeonEntry');
  return $('contentDismiss');
 }
 if(dialog===resultWindow)return step===4&&!$('resultNext').hidden?$('resultNext'):$('resultClose');
 if(dialog===forge){
  if(rpg.forgeDraft)return $('forgeFinish');
  if(step===4&&!$('forgeOne').disabled)return $('forgeOne');
  if(step===5)return $('forgeResultList').querySelector('button[data-change="up"]:enabled')||$('closeForge');
  return $('closeForge');
 }
 if(dialog===bag){
  if(step===5&&valid(selectedId)&&gearChange(catalog[selectedId]).change>0&&s.owned.includes(selectedId))return $('bagEquip');
  return $('closeBag');
 }
 return null;
}
function tutorialReason(target,step){
 switch(target.id){
  case 'pause':return '자동 사냥으로 골드를 모아요';
  case 'questOpen':return '여기서 퀘스트 보상을 확인해요';
  case 'questGuide':return '가이드에서 다음 목표를 봐요';
  case 'questClaimAll':return '성장에 쓸 보상을 한 번에 받아요';
  case 'questGo':return target.dataset.quest==='slot'?'바로가기로 장비 부위를 강화해요':'바로가기로 다음 목표에 도전해요';
  case 'materialDungeonEntry':return '적 32명을 잡아 제련석을 모아요';
  case 'resultNext':return '얻은 제련석으로 장비를 만들어요';
  case 'resultClose':return pendingResults.length?'다음 결과를 확인해요':'결과를 확인해요';
  case 'forgeOne':return '제련석 '+forgeStoneCost+'개로 첫 장비를 만들어요';
  case 'forgeFinish':return '완성하면 지금 바로 장착할 수 있어요';
  case 'questClose':return '사냥을 계속해요';
  case 'guideTarget':
  case 'trainingNext':
   if(activeGoal.target==='훈련')return '모은 골드로 공격력을 높여요';
   if(activeGoal.target==='스킬 편성')return '스킬을 조합해 피해를 늘려요';
   if(activeGoal.target==='던전')return '첫 장비에 필요한 제련석을 얻어요';
   if(activeGoal.target==='대장간')return rpg.forgeDraft?'제작 중인 장비를 완성해요':'제련석으로 첫 장비를 만들어요';
   if(activeGoal.target==='가방')return '새 장비의 효과를 비교해요';
   if(activeGoal.target==='보상 확인')return '완료한 퀘스트의 보상을 확인해요';
   return activeGoal.title;
  case 'bookAction':
   return chosen===practiceId?skillText(chosen):'휩쓸기 스킬을 먼저 넣어요';
  case 'bookPracticeDone':return '전투에서 적중하면 효과가 표시돼요';
  case 'contentDismiss':
  case 'closeForge':
  case 'closeBag':
  case 'bookClose':
  case 'trainExit':
   return ['','닫고 공격 훈련을 이어가요','닫고 스킬을 조합하러 가요',
    '닫고 재료 던전으로 가요','닫고 장비를 만들러 가요','닫고 장비의 효과를 비교해요','퀘스트 보상을 받으러 가요'][step];
 }
 const result=target.closest('#forgeResultList .forgeResultItem');
 if(target.id==='bagEquip'||result){
  const stat=gearStats[catalog[result?Number(result.dataset.itemId):selectedId].slot];
  if(stat==='방어 단계')return '장착하면 받는 피해가 줄어요';
  if(stat==='최대 체력')return '장착하면 최대 체력이 늘어요';
  return '장착하면 공격력이 올라요';
 }
 if(target.closest('#trainNav'))return '성장 탭에서 공격력을 올려요';
 if(target.closest('#trainAmounts'))return '한 번씩 강화해요';
 if(target.classList.contains('practiceChoice'))return (selectedSlot+1)+'번 칸에서 시너지 대상을 확인해요';
 if(target.closest('#bookSlots'))return '옆 칸에서 시너지 발동';
 return '공격력이 올라요 · '+(firstAttackTarget-s.level)+'회 남음';
}
function positionTutorialTip(target,rect,x,y,above){
 const {width,height}=tutorialTip.getBoundingClientRect();
 const clamp=(v,max)=>Math.max(12,Math.min(v,max-12));
 const beside=!tutorialHand.classList.contains('fromRight')&&!tutorialHand.classList.contains('fromLeft');
 let left,top,tail;
 if(beside){
  // A vertical hand can be on either edge, including the first tab of a menu.
  const flipped=tutorialHand.classList.contains('leftward');
  const leftSpace=x-(flipped?48:35);
  if(leftSpace>=width+12){
   left=leftSpace-width;tail='right';
  }else{
   left=x+48;tail='left';
  }
  top=y+(above?-38:36)-height/2;
 }else{
  const panel=target.closest('dialog')?.getBoundingClientRect();
  const edge=(panel?.left??0)+12;
  left=Math.max(edge,Math.min(x-width/2,innerWidth-width-edge));
  const below=!target.classList.contains('practiceChoice')&&target.id!=='questClaimAll'&&rect.bottom+height+28<=innerHeight;
  top=below?rect.bottom+16:rect.top-height-16;
  tail=below?'top':'bottom';
  tutorialTip.style.setProperty('--tip-x',Math.max(17,Math.min(width-17,x-left))+'px');
 }
 tutorialTip.dataset.tail=tail;
 tutorialTip.style.left=Math.round(clamp(left,innerWidth-width))+'px';
 tutorialTip.style.top=Math.round(clamp(top,innerHeight-height))+'px';
}
// Give a new player one unobstructed encounter before prompting them to spend the gold.
let awaitingFirstPack=s===initialPlayer;
function updateTutorial(){
 if(!s.handTutorial)return;
 const dialog=document.querySelector('dialog[open]');
 if(awaitingFirstPack){
  if(!dialog&&!paused&&s.stage===1&&s.wave===1&&s.level===1&&
     (!waveHunt?.index||s.gold<rankQuote(stats[0],1).price))return;
  awaitingFirstPack=false;
 }
 const rows=questRows('guide'),step=tutorialStep(rows);
 if(s.stage>1||step===rewardLesson&&introPaid(rows)&&!questWindow.open){finishTutorial(step!==rewardLesson);return}
 if(sleeping||field||s.wave===bossWave||forgePlayback||
    (dialog&&![trainingWindow,skillBook,bag,questWindow,contentWindow,resultWindow,forge].includes(dialog))){
  clearTutorialPointer();return;
 }
 // A modal lives in the browser's top layer. Keep the pointer in that same layer.
 const header=dialog?dialog.querySelector('.uiDialogHeader'):$('combatRoundHud');
 if(header&&tutorialBar.parentNode!==header){
  if(dialog)header.lastElementChild.before(tutorialBar);
  else header.append(tutorialBar);
 }
 tutorialBar.hidden=!header;
 const number=dialog===trainingWindow&&$('trainingNext')?1:dialog===skillBook&&!$('bookPracticeDone').hidden?2:step;
 const label=number+' / '+rewardLesson+(dialog?'':' · '+questLessons[step]);
 setCombatHudText('tutorialStep',label);
 $('tutorialSkip').hidden=false;
 const control=tutorialControl(dialog,step);
 const target=control&&!control.disabled&&!control.hidden?control:null;
 if(tutorialTarget!==target){
  tutorialTarget?.classList.remove('tutorialTarget');
  tutorialTarget=target;
  if(target){
   target.classList.add('tutorialTarget');
   if(dialog)target.scrollIntoView({block:'nearest',inline:'nearest'});
  }
 }
 if(!target){tutorialFocus.hidden=true;return}
 const rect=target.getBoundingClientRect();
 // Place the glove alongside the numbers and keep the fingertip inside the action.
 const fromLeft=!!target.closest('.trainRank')||target.id==='forgeFinish';
 const inset=target.closest('#forgeResultList')||['trainingNext','bookPracticeDone','bagEquip','questGo','questClaimAll',
  'materialDungeonEntry','resultNext','resultClose'].includes(target.id);
 const picking=target.classList.contains('practiceChoice');
 const small=target.id==='bookAction'||target.id==='forgeOne'||picking;
 const fromRight=inset||small;
 const above=picking||target.id==='guideTarget'||target.id==='questOpen'||!!target.closest('#trainNav')||rect.bottom+58>innerHeight;
 const x=Math.round(target.id==='questOpen'?rect.left+14:fromLeft?rect.left+7:rect.right-(inset?44:picking?24:fromRight?31:14));
 const y=Math.round(fromLeft?rect.top+15:fromRight?rect.bottom-15:above?rect.top+6:rect.bottom-6);
 const visible=target.contains(document.elementFromPoint(x,y));
 if(!visible){tutorialFocus.hidden=true;return}
 const layer=dialog||document.body;
 if(tutorialFocus.parentNode!==layer)layer.append(tutorialFocus);
 tutorialFocus.style.left=rect.left-2+'px';
 tutorialFocus.style.top=rect.top-2+'px';
 tutorialFocus.style.width=rect.width+4+'px';
 tutorialFocus.style.height=rect.height+4+'px';
 tutorialHand.style.left=x+'px';
 tutorialHand.style.top=y+'px';
 tutorialHand.classList.toggle('above',above);
 tutorialHand.classList.toggle('leftward',x>innerWidth-52);
 tutorialHand.classList.toggle('fromLeft',fromLeft);
 tutorialHand.classList.toggle('fromRight',fromRight);
 tutorialHand.classList.toggle('smallHand',small);
 setCombatHudText('tutorialTip',tutorialReason(target,step));
 tutorialFocus.hidden=false;
 positionTutorialTip(target,rect,x,y,above);
}
let tutorialScheduled=false;
function scheduleTutorial(){
 if(!s.handTutorial||tutorialScheduled)return;
 tutorialScheduled=true;
 requestAnimationFrame(()=>{
  tutorialScheduled=false;
  if(!s.handTutorial)return;
  updateFieldGuide(1);
  updateTutorial();
 });
}
// Replace the mark in the same click, before a quick second tap can hit a disabled action.
document.addEventListener('click',()=>{
 if(!s.handTutorial)return;
 updateFieldGuide(1);
 updateTutorial();
});
document.addEventListener('close',scheduleTutorial,true);
document.addEventListener('scroll',scheduleTutorial,true);
addEventListener('resize',()=>{
 if(tutorialTarget?.closest('dialog[open]'))tutorialTarget.scrollIntoView({block:'nearest',inline:'nearest'});
 scheduleTutorial();
});
// The field and quest book share routes. A shortcut never spends currency or starts a paid run.
const questTabs={guide:'가이드',daily:'일일',weekly:'주간',repeat:'반복'};
const questCurrencies={gold:['골드','uiGold'],material:['금속 조각','uiMetal'],rubies:['루비','uiRuby']};
const questRewards=amounts=>Object.entries(questCurrencies).filter(([key])=>amounts[key]>0)
 .map(([key,[label]])=>label+' +'+fmt(amounts[key])).join(' · ');
const guideIndex=row=>questDefs.guide.findIndex(q=>q.id===row.id)+1;
const nextGuide=rows=>rows.find(q=>!q.ready&&!q.claimed&&!q.locked);
const currentGuide=()=>nextGuide(questRows('guide'));
const bossGuide=row=>row?.id==='boss'||row?.id==='boss2';
// Suggest a survival milestone only after repeated knockdowns while hunting.
function guideTraining(row){
 if(row?.id==='power')return {stat:stats[0],target:row.goal};
 if(!bossGuide(row)||huntDowns<2||s.bossWall||s.wave===bossWave||field)return null;
 if(s.health<25)return {stat:stats[2],target:25};
 if(s.defense<10)return {stat:stats[1],target:10};
 return null;
}
function bossGuideRoute(row){
 const training=guideTraining(row);
 if(training){
  const {stat,target}=training;
  return {title:stat.name+' Lv.'+target+'까지 강화',target:'훈련',open:()=>openTrainingGoal('survive'),
   detail:'사냥 중 '+huntDowns+'회 다운'};
 }
 if(s.wave>=18){
  const advice=bossRecommendation();
  return {target:'스킬 편성',open:openCoach,detail:usingTemplate(advice.preset)?'조합 적용 · 자동 도전':advice.combo+' 확인'};
 }
 if(!equipped().some(id=>isActive(id)&&skillData[id].family==='휩쓸기')){
  return {title:'사냥 조합으로 무리 정리',target:'스킬 편성',open:()=>openSkillBook({coach:'hunt'}),
   detail:s.wave+' / '+ordinaryWaves+'웨이브'};
 }
 if(combatPower()<recommendedBossPower())return {target:'훈련',open:()=>openTrainingGoal('attack'),detail:'권장 전투력 '+fmt(recommendedBossPower())};
 return {target:'보스 정보',open:()=>openHud('boss'),detail:ordinaryWaves+'웨이브 후 자동 도전'};
}
let questTab='guide',questReceipt='',questLayout='';
function questRoute(row){
 const route=(target,open,detail=row.detail)=>({target,open,detail});
 const attack=()=>openTrainingGoal('attack');
 const dungeon=()=>route('던전',openMaterials,dungeonForgeClaimsLeft()?'제련석 +'+dungeonForgeStones:'금속 조각 +'+dungeonRewards('dungeon',1).metal);
 switch(row.action){
  case 'attack':return route('훈련',attack);
  case 'power':return route('훈련',()=>openTrainingGoal('power'));
  case 'link':return route('스킬 편성',openPractice);
  case 'gear':{
   const item=tutorialGear()||gearUpgrade();
   if(!item)return questRoute({...row,action:'forge'});
   return {...route('가방',()=>openGearBag(item.id),gearImpact(item).text),item};
  }
  case 'dungeon':return dungeon();
  case 'rare':case 'forge':
   if(rpg.forgeDraft)return route('대장간',openForge,'제작 중인 장비 완성');
   if(rpg.forgeStones>=forgeStoneCost)return route('대장간',openForge,'제련석 '+fmt(rpg.forgeStones)+'개 보유');
   if(dungeonForgeClaimsLeft())return {...dungeon(),detail:'제련석 '+(forgeStoneCost-rpg.forgeStones)+'개 부족'};
   if(!bossLoot().stones)return route('레이드',()=>openContentEntry('dungeon','raidEntry'),'레이드 승리 시 제련석 +'+raidForgeStones);
   return route('보스',()=>openHud('boss'),bossLootText());
  case 'slot':{
   const id=s.worn.find(valid)??s.owned[0];
   if(!valid(id)||s.material<slotCost(catalog[id].slot))return dungeon();
   return route('가방',()=>{
    openGearBag(id);
    $('slotEnhance').querySelector('button').focus();
   },'금속 조각 '+slotCost(catalog[id].slot)+'개 사용');
  }
  case 'job':
   if(jobReady(s.job))return route('전직',()=>openTrainingGoal('job'));
   if(s.stage<jobs[0].chapter)return route('보스',()=>openHud('boss'),'1-2 진입 필요');
   return route('훈련',attack,'공격 Lv.'+jobs[0].rank+' 필요');
  case 'upgrade':{
   const slot=equipped().findIndex(id=>id!=null&&skillUpgradeReady(id));
   const skill=slot>=0?equipped()[slot]:skillData.findIndex((_,id)=>skillUpgradeReady(id));
   if(skill<0)return route('던전',openMaterials,'재료 던전에서 스킬 조각 획득');
   const choice=slot>=0?{slot}:{skill};
   return route('스킬',()=>openSkillBook({...choice,upgrade:true}),skillData[skill].name+' 강화 가능');
  }
  case 'raid':return route('레이드',()=>openContentEntry('dungeon','raidEntry'),freeRaids()?'무료 입장 '+freeRaids()+'회 남음':'내일 무료 입장 충전');
  case 'boss':case 'boss2':
   if(s.bossWall)return route('스킬 편성',openCoach,'보스 공략 후 다시 도전');
   return bossGuideRoute(row);
  case 'hunt':return route('사냥',()=>{if(paused)$('pause').click()});
 }
}
function guideQuestGoal(){
 const rows=questRows('guide'),row=nextGuide(rows);
 const rewardGoal={target:'보상 확인',title:'가이드 퀘스트 완료',detail:'퀘스트에서 보상 받기',open:()=>openQuests('guide')};
 if(s.handTutorial&&tutorialStep(rows)===rewardLesson&&!introPaid(rows)){
  const ready=rows.filter(q=>q.ready);
  return {...rewardGoal,title:'가이드 '+ready.length+'개 완료',detail:'퀘스트에서 보상 한 번에 받기'};
 }
 if(!row)return rows.some(q=>q.ready)?rewardGoal:null;
 // When a player opts out, keep the early suggestion for an empty skill slot.
 if(!s.handTutorial&&row.id==='attack'&&s.wave>=3&&learningSynergy()&&!rows[1].progress){
  return {title:'스킬 시너지 만들기',...questRoute(rows[1])};
 }
 const route=questRoute(row);
 let title=route.title||row.title;
 if(row.id==='attack')title='공격 Lv.'+firstAttackTarget+'까지 '+(firstAttackTarget-s.level)+'회 강화';
 if(row.id==='power')title='공격 훈련 '+s.level+' / '+row.goal;
 if(row.id==='link')title='스킬 시너지 만들기';
 if(row.id==='gear')title=route.item?route.item.name+' 장착하기':'첫 장비를 제작하고 장착하기';
 if(row.id==='rare')title='레어 해금 · 제작 '+row.progress+' / '+row.goal;
 const info=['dungeon','gear','rare','forge','boss','boss2','slot','upgrade'].includes(row.id)?route.detail:questRewards(row.reward);
 return {...route,title,detail:'가이드 '+String(guideIndex(row)).padStart(2,'0')+' · '+info};
}
function questOverview(){
 const groups={};
 let total=0;
 for(const key of Object.keys(questTabs)){
  const rows=questRows(key),count=rows.filter(row=>row.ready).length;
  groups[key]={rows,count};
  total+=count;
 }
 const badge=$('questBadge');
 if(badge.hidden!==!total)badge.hidden=!total;
 setCombatHudText('questBadge',String(total));
 const label='퀘스트 열기'+(total?' · 보상 받을 목표 '+total+'개':'');
 if($('questOpen').ariaLabel!==label)$('questOpen').ariaLabel=label;
 if(questWindow.open)renderQuestBook(groups);
}
function openQuests(tab){
 questTab=tab||Object.keys(questTabs).find(key=>questRows(key).some(q=>q.ready))||'guide';
 questReceipt=questLayout='';
 if(!questWindow.open)questWindow.showModal();
 questOverview();
 $('questList').scrollTop=0;
}
function visitQuest(tab,id){
 if(tab!==questTab||!questWindow.open)return;
 const row=questRows(tab).find(q=>q.id===id);
 if(!row||row.ready||row.claimed||row.locked||field){questOverview();return}
 const route=questRoute(row);
 questWindow.close();
 route.open();
}
function renderQuestBook(groups){
 const {rows,count}=groups[questTab],guideTab=questTab==='guide',repeat=questTab==='repeat';
 const done=rows.filter(q=>q.ready||q.claimed).length;
 const current=guideTab?nextGuide(rows):null;
 const teaching=guideTab&&s.handTutorial&&tutorialStep(rows)===rewardLesson&&!introPaid(rows);
 for(const tab of $('questTabs').children){
  const key=tab.dataset.questTab,n=groups[key].count;
  tab.setAttribute('aria-pressed',key===questTab);
  tab.classList.toggle('hasReward',n>0);
  tab.setAttribute('aria-label',questTabs[key]+(n?' · 받을 보상 '+n+'개':''));
 }
 const headings={guide:current?'챔피언의 길':'가이드 완료',daily:'오늘의 목표',weekly:'이번 주 목표',repeat:'누적 사냥 보상'};
 const rules={guide:teaching?'첫 훈련과 장착을 마쳤어요. 보상을 받아 보세요.':current?'미리 끝낸 목표는 순서가 오면 보상을 받을 수 있어요.':'일일·주간·반복 탭에서 새 목표를 확인하세요.',
  daily:'매일 0시 초기화(한국 시간) · 미수령 보상 소멸',weekly:'월요일 0시 초기화(한국 시간) · 미수령 보상 소멸',repeat:'여러 회차를 한 번에 받아도 남은 진행도는 유지돼요.'};
 setCombatHudText('questHeading',headings[questTab]);
 setCombatHudText('questTotal',repeat?'보상 '+rows.reduce((n,q)=>n+q.units,0)+'회':done+' / '+rows.length);
 const meter=$('questMeter');
 meter.hidden=repeat;meter.max=rows.length;meter.value=done;
 setCombatHudText('questRule',rules[questTab]);
 const list=$('questList');
 // Reuse focused buttons while the kill counts advance under the dialog.
 const rank=q=>q.claimed?3:q.ready?(teaching||!guideTab?0:1):q.locked?2:guideTab?0:1;
 const ordered=rows.slice().sort((a,b)=>rank(a)-rank(b));
 const routes=ordered.map(q=>q.ready||q.claimed||q.locked?null:questRoute(q));
 const layout=questTab+ordered.map((q,i)=>[q.id,rank(q),routes[i]?.target,routes[i]?.detail,!!field].join(':')).join('|');
 if(layout!==questLayout){
  const focus=list.contains(document.activeElement)?document.activeElement.dataset.quest:null;
  const scroll=list.scrollTop;
  questLayout=layout;
  const nodes=ordered.map((q,i)=>{
   const route=routes[i],active=current===q;
   const card=document.createElement('article');
   card.className='questRow '+(active?'questCurrent':q.ready?'questReady':q.claimed?'questPaid':q.locked?'questFuture':'');
   card.innerHTML='<div class="questArt"><img alt=""></div><div class="questCopy"><strong></strong><small></small><span></span></div><b></b>';
   card.querySelector('img').src=assets[q.icon]||assets.uiTrain;
   card.querySelector('strong').textContent=(guideTab?String(guideIndex(q)).padStart(2,'0')+'  ':'')+q.title;
   const context=route&&['dungeon','forge','rare','raid','boss','boss2','slot','upgrade','job'].includes(q.action)
    &&route.detail!==q.detail?' '+route.detail:'';
   card.querySelector('small').textContent=q.detail+context;
   card.querySelector('small').hidden=!route;
   const prize=card.querySelector('.questCopy span');
   for(const [key,[label,icon]] of Object.entries(questCurrencies)){
    if(q.reward[key])prize.innerHTML+=currencyMarkup(icon,(repeat?'회당 ':'')+label+' +'+fmt(q.reward[key]),{decorative:true});
   }
   if(route){
    const tab=questTab;
    const button=actionButton(card,active?'바로가기 · '+route.target:route.target,()=>visitQuest(tab,q.id),!!field);
    button.dataset.quest=q.id;
    if(active)button.id='questGo';
    if(field)button.textContent='도전 중';
    button.setAttribute('aria-label',q.title+' · '+button.textContent);
   }
   return card;
  });
  list.replaceChildren(...nodes);
  list.scrollTop=scroll;
  if(focus)list.querySelector('[data-quest="'+focus+'"]')?.focus({preventScroll:true});
 }
 ordered.forEach((q,i)=>{
  const status=list.children[i].querySelector(':scope > b');
  const text=q.claimed?'수령 완료':q.ready?(repeat?'완료 ×'+q.units:'✓ 완료'):
   q.locked&&q.progress>=q.goal?'미리 달성':fmt(q.progress)+' / '+fmt(q.goal);
  if(status.textContent!==text)status.textContent=text;
 });
 const claim=$('questClaimAll');
 claim.hidden=!count;
 claim.disabled=!count;
 if(count)setCombatHudText('questClaimAll',repeat?'반복 보상 '+fmt(rows.reduce((n,q)=>n+q.units,0))+'회 받기':questTabs[questTab]+' 보상 '+count+'개 받기');
 $('questFooter').hidden=!count&&!questReceipt;
 setCombatHudText('questPayout',questReceipt||'');
 $('questPayout').hidden=!questReceipt;
}
$('questClose').onclick=()=>questWindow.close();
$('questOpen').onclick=()=>openQuests();
$('questTabs').onclick=event=>{
 const tab=event.target.closest('[data-quest-tab]');
 if(tab)openQuests(tab.dataset.questTab);
};
$('questClaimAll').onclick=()=>{
 if(!questWindow.open)return;
 const reward=claimQuests(questTab);
 if(!reward){questOverview();return}
 questReceipt='수령 완료 · '+questRewards(reward);
 recordMessage(questReceipt);sfx('level');
 questOverview();
 $('questList').scrollTop=0;
 updateFieldGuide(1);
};
function fieldGoal(){
 if(field){
  const training=mode==='trial'||mode==='dummy';
  const title=training?'편성을 바꿔 피해량 비교':mode==='raid'?(hasHeavySkill()?'빈틈에 강타로 피니시':'어퍼컷을 넣어 피니시 발동'):'돌진과 휩쓸기로 4무리 돌파';
  return {icon:'uiSkills',detail:combatModeLabels[mode][0]+' 진행 중',title,target:'스킬 편성',open:()=>openSkillBook({coach:training?false:mode})};
 }
 // Returning from a long idle session may leave an unfinished lesson at wave 20.
 if(s.handTutorial&&s.stage===1&&s.wave!==bossWave&&!rpg.forgeDraft){
  const lesson=guideQuestGoal();
  if(lesson)return lesson;
 }
 if(s.campaignComplete){
  return {icon:'portraitGold',detail:'20-5 완주 · 마지막 거리 반복 사냥',title:'승급 보상과 유지 항목 확인',target:'콘텐츠',
   open:()=>openContentEntry('content','prestigeEntry')};
 }
 if(s.bossWall||s.wave===bossWave){
  const report=s.bossWall&&currentBossFailure();
  const advice=bossRecommendation(report);
  const detail=report?report.result+' · 보스 체력 '+(report.remaining??100)+'%':bossName()+' 공략';
  const ready=usingTemplate(advice.preset);
  const title=advice.combo+' 확인하기';
  return {icon:bossPortrait(),detail,title:ready?(s.bossWall?'추천 조합으로 재도전 준비':'추천 조합으로 전투 중'):title,target:'스킬 편성',open:openCoach};
 }
 if(rpg.forgeDraft){
  return {icon:'uiForge',detail:'제작 중인 장비 '+rpg.forgeDraft.items.length+'개',title:'제련하거나 장비 완성하기',target:'대장간',open:openForge};
 }
 const questGoal=guideQuestGoal();
 if(questGoal)return questGoal;
 if(s.wave>=18){
  return {icon:bossPortrait(),detail:ordinaryWaves+'웨이브 완료 후 등장',title:bossName()+' 공략 준비',target:'스킬 편성',open:openCoach};
 }
 const better=gearUpgrade();
 if(better){
  return {icon:'equipment'+better.id,detail:gearImpact(better).text,title:better.name+' 장착하기',target:'가방',
   open:()=>openGearBag(better.id)};
 }
 if(s.job<jobs.length&&jobReady(s.job)){
  return {icon:'uiTrain',detail:'전직 조건 달성',title:jobs[s.job].name+' 전직하기',target:'전직',open:()=>openTrainingGoal('job')};
 }
 if(prestigeReady()&&!rpg.prestigeCount&&!rpg.tips.includes('prestige')){
  return {icon:'uiContent',detail:'승급 시 챔피언 벨트 +'+prestigeGain(),title:'승급 효과와 초기화 범위 확인',target:'콘텐츠',
   open:()=>openContentEntry('content','prestigeEntry')};
 }
 if(autoUpgradeOpen()&&!rpg.autoUpgrade&&!rpg.tips.includes('auto')){
  return {icon:'uiTrain',detail:'모은 골드로 공격·체력 강화',title:'자동 강화 설정하기',target:'훈련',open:()=>openTrainingGoal('auto')};
 }
 if(!rpg.slotLevels.some(level=>level>0)){
  const id=s.owned.find(id=>slotCost(catalog[id].slot)<=s.material);
  if(id!=null){
   const slot=catalog[id].slot;
   return {icon:'equipment'+id,detail:'금속 조각 '+slotCost(slot)+'개 사용',title:slots[slot]+' 부위 강화하기',target:'가방',
    open:()=>{openGearBag(id);$('slotEnhance').querySelector('button').focus()}};
  }
 }
 const index=equipped().findIndex(id=>id!=null&&skillUpgradeReady(id));
 if(index>=0){
  const id=equipped()[index];
  return {icon:'uiSkills',detail:'스킬 조각 '+fmt(rpg.shards[id])+' / '+skillUpgradePrice(id),title:skillData[id].name+' 강화 가능',
   target:'스킬',open:()=>openSkillBook({slot:index,upgrade:true})};
 }
 if(freeRaids()){
  return {icon:'cardRaid',detail:'오늘 무료 입장 '+freeRaids()+'회 남음',title:'레이드 승리 시 제련석 +'+raidForgeStones,target:'레이드',open:()=>openContentEntry('dungeon','raidEntry')};
 }
 if(s.stage>=2&&!rpg.dummyBest&&!rpg.tips.includes('dummy')){
  return {icon:'cardDummy',detail:'허수아비 훈련 30초',title:'스킬별 피해량 확인',target:'콘텐츠',open:()=>openContentEntry('content','dummyEntry')};
 }
 if(rpg.forgeStones>=forgeStoneCost){
  return {icon:'uiForge',detail:'제련석 '+fmt(rpg.forgeStones)+'개 보유',title:'장비 '+fmt(rpg.forgeStones/forgeStoneCost)+'개 제작 가능',target:'대장간',open:openForge};
 }
 return {icon:bossPortrait(),detail:stageLabel()+' · '+ordinaryWaves+'웨이브 완료 후 등장',title:bossName()+' 공략 보기',target:'보스',open:()=>openHud('boss')};
}
function updateFieldGuide(dt){
 guideClock+=dt;
 if(activeGoal&&guideClock<.25)return;
 guideClock=0;
 if(sleeping)return;
 if(rpg.autoUpgrade&&!rpg.tips.includes('auto'))rpg.tips.push('auto');
 if(s.level>=firstAttackTarget&&!rpg.tips.includes('upgrade')){
  rpg.tips.push('upgrade');
  if(s.stage===1)trackEvent('tutorial_step',{step:'upgrade'});
 }
 const goal=fieldGoal();
 questOverview();
 setCombatHudText('guideTitle',goal.title);
 setCombatHudText('guideHint',goal.detail);
 setCombatHudText('guideTarget',goal.target);
 activeGoal=goal;
}
$('guideAction').onclick=()=>activeGoal?.open();
$('guideToggle').onclick=()=>{
 const collapsed=guide.classList.toggle('compact');
 $('guideToggle').setAttribute('aria-expanded',String(!collapsed));
 $('guideToggle').setAttribute('aria-label',collapsed?'목표 펼치기':'목표 접기');
};
const combatScoreTemplate=$('combatScoreTemplate');
function openCampaignMap(chapter=chapterNo()){
 const start=(chapter-1)*stagesPerChapter+1;
 preparePanel('챔피언의 길','현재 '+stageLabel()+' · 최초 돌파 '+rpg.clearedStage+' / '+lastStage);
 const picker=document.createElement('select');
 picker.id='districtPicker';
 picker.setAttribute('aria-label','둘러볼 챕터');
 chapterStreets.forEach((street,i)=>{
  const end=(i+1)*stagesPerChapter;
  picker.add(new Option((i+1)+'장 · '+street.name+(end<=rpg.clearedStage?' ✓':''),i+1));
 });
 picker.value=chapter;
 picker.onchange=()=>{openCampaignMap(Number(picker.value));$('districtPicker').focus()};
 const list=document.createElement('ol');
 list.className='campaignRoad';
 for(let i=start;i<start+stagesPerChapter;i++){
  const opponent=ringBoss(i),row=document.createElement('li'),done=i<=rpg.clearedStage,current=i===s.stage&&!s.campaignComplete;
  row.className=current?'now':done?'done':'';
  const status=current?(done?'재진행':'진행 중'):done?'돌파':isChapterBoss(i)?'챕터 보스':'미도달';
  row.innerHTML='<b>'+stageLabel(i)+'</b><span class="mapBoss"><img alt=""><span><b>'+opponent.name+'</b><small>'+bossPatternText(opponent)+'</small></span></span><strong>'+status+'</strong>';
  const img=row.querySelector('img');
  img.src=assets[bossPortrait(i)];
  img.style.filter=opponent.filter;
  list.append(row);
 }
 const caption=document.createElement('p');
 caption.className='mapCaption';
 caption.textContent=chapter===chapterNo()?(s.campaignComplete?'완주 · 마지막 거리 반복 사냥':stageLabel()+' 보상 · '+bossLootText()):'지역 정예 · '+chapterStreet(start).elite;
 $('panelText').append(picker,list,caption);
 if(chapter!==chapterNo())panelButton('현재 스테이지 보기',()=>openCampaignMap());
 else if(!s.campaignComplete)panelButton('현재 보스 공략',()=>openHud('boss')).classList.add('uiPrimary');
 panelButton('챕터 보상 · 일일 정산',showChapterRewards);
 if(!panel.open)panel.showModal();
}
if(combatScoreTemplate?.content){
 const portrait=$('portrait');
 for(const action of ['record','loot']){
  document.querySelector('.rail [data-action='+action+']').remove();
  combatScoreTemplate.content.querySelector('[data-action='+action+']').onclick=()=>openHud(action);
 }
 document.querySelector('.rail.left').append($('openForge'));
 document.querySelector('header.hud').replaceWith(combatScoreTemplate.content);
 document.querySelector('.objective')?.remove();
 $('combatPortraitMount').replaceWith(portrait);
 $('campaignEntry').onclick=()=>openCampaignMap();
 for(const [id,key] of [['combatGoldLabel','uiGold'],['combatMetalLabel','uiMetal'],['combatRubyLabel','uiRuby']])decorateIcon($(id),key);
}
const combatModeLabels={
 raid:['파티 레이드','골든 챔피언 · 제련석 '+raidForgeStones+'개'],
 trial:['한계 돌파','피해 기록 도전'],
 dummy:['허수아비 훈련','스킬 배치 시험'],
 dungeon:['재료 던전','제련석·금속 조각 수집']
};
function setCombatHudText(id,text){
 const el=$(id);
 if(el.textContent!==text)el.textContent=text;
}
function updateCombatScoreboard(){
 const chapterBoss=!field&&s.wave===bossWave;
 const encounter=field?mode:'',labels=combatModeLabels[encounter];
 setCombatHudText('stage',labels?.[0]||stageLabel());
 const steps=$('stageSteps');
 steps.hidden=!!field;
 const route=s.campaignComplete?'complete':stageLabel();
 if(steps.dataset.route!==route){
  steps.dataset.route=route;
  steps.replaceChildren(...Array.from({length:stagesPerChapter},(_,i)=>{
   const pip=document.createElement('i');
   pip.className=s.campaignComplete||i+1<stageNo()?'done':i+1===stageNo()?'now':'';
   return pip;
  }));
  $('campaignEntry').setAttribute('aria-label',chapterNo()+'장 '+stageNo()+'스테이지 · 챔피언의 길 진행 보기');
  if(panel.open&&$('districtPicker'))openCampaignMap();
 }
 const arenaHint=isDungeonMode(encounter)?field.tier+'단계'+(isBreakthrough(field.tier)?' 돌파전':'')+' · '+(field.practice?'연습 · 보상 없음':encounter==='raid'?'골든 챔피언':field.bundle.stones?'제련석 '+field.bundle.stones+'개':'금속 조각 '+field.bundle.metal+'개'):null;
 setCombatHudText('routeHint',arenaHint||labels?.[1]||(chapterBoss?bossName():chapterStreet().name));
 setCombatHudText('gold',fmt(s.gold));
 setCombatHudText('ore',fmt(s.material));
 setCombatHudText('rubyHud',fmt(rpg.rubies));
 const power=combatPower();shownPower=Math.abs(power-shownPower)<1?power:shownPower+(power-shownPower)*.15;
 setCombatHudText('powerHud',fmt(shownPower));$('powerHud').classList.toggle('rising',power>shownPower+.5);
 const maximum=maxHp(),health=clamp(hp/maximum,0,1)||(hp===Infinity?1:0);
 setCombatHudText('combatHpValue',Math.round(health*100)+'%');
 $('combatHp').value=health;
 const activity=resultWindow.open?'전투 대기':paused?'일시정지':bossEntranceLeft>0?'대결 준비':'자동 전투';
 setCombatHudText('combatAuto',activity);
 $('combatAuto').classList.toggle('combatInactive',paused||resultWindow.open||bossEntranceLeft>0);

 const total=waveSize();
 let label='웨이브',round=s.wave+' / '+ordinaryWaves,goal='처치 '+defeated+' / '+total;
 let detail=waveHunt?'무리 '+(waveHunt.index+1)+' / '+waveHunt.packs.length:'무리 접근 중';
 let progress=defeated/total,progressLabel='처치 진행률',warning='';
 if(chapterBoss||encounter==='raid'){
  label=chapterBoss?'보스전':'남은 시간';
  round=Math.max(0,Math.ceil(chapterBoss?curve.bossTime-bossClock:encounterRemaining))+'초';
  const enemy=mobs.find(m=>m.type==='boss');
  if(enemy?.charge)warning=enemy.charge.phase==='aim'?'돌진 예고 · 가드 또는 회피':'돌진 중';
  if(encounter==='raid'){
   if(enemy?.charge?.phase==='aim'&&time>=companions[0].readyAt)warning='돌진 예고 · 수비 동료가 차단 준비 중';
   if(enemy?.raidOpening&&enemy.open>0)warning='빈틈 '+enemy.open.toFixed(1)+'초 · '+(hasHeavySkill()?'강타 피니시':'강타 스킬 미장착');
   if(enemy?.raidRetreatLeft>0)warning='보스 후퇴 · 추격 중';
  }
  if(enemy?.armor>0)warning='갑옷 방어 중 · 빈틈을 만들어 파괴';
  progress=enemy?enemy.hp/enemy.max:1;progressLabel='남은 보스 체력';
  goal='보스 체력 '+Math.round(clamp(progress,0,1)*100)+'%';
  detail=chapterBoss?'제한 '+curve.bossTime+'초':companions.length===2?'차단 '+companions[0].blocks+' · 빈틈 '+companions[1].openings+' · 연계 '+companions[1].finishers:'제련석 '+raidForgeStones+'개';
  if(chapterBoss&&bossEntranceLeft>0)detail=Math.ceil(bossEntranceLeft)+'초 후 시작';
 }else if(encounter){
  label='남은 시간';round=Math.max(0,Math.ceil(encounterRemaining))+'초';
  if(encounter==='trial'||encounter==='dummy'){
   const duration=encounter==='trial'?trialDuration:30;
   progress=encounterRemaining/duration;progressLabel='남은 도전 시간';
   goal='피해 '+fmt(trialDamage);
   detail=encounter==='trial'?'최고 '+(rpg.trialStandardBest===null?'—':fmt(rpg.trialStandardBest)):'초당 '+fmt(trialDamage/Math.max(1,duration-encounterRemaining));
  }else detail='무리 '+field.pack+' / 4';
 }else if(s.campaignComplete){
  detail='완주 · 반복 사냥';
 }else if(s.wave===ordinaryWaves&&s.bossWall){
  detail='보스 재도전 준비';
 }
 setCombatHudText('combatRoundLabel',label);
 setCombatHudText('wave',round);
 setCombatHudText('goal',goal);
 setCombatHudText('combatRoundDetail',detail);
 setCombatHudText('combatWarning',warning);
 const bar=$('waveBar');
 bar.value=clamp(progress,0,1)||0;
 if(bar.getAttribute?.('aria-label')!==progressLabel)bar.setAttribute('aria-label',progressLabel);
}
function updateCombatHud(){
 updateCombatScoreboard();
 const set=equipped(),links=currentLinks();
 skillSlots.forEach((slot,i)=>{
  const id=set[i],info=skillData[id];
  const name=slot.querySelector('b'),icon=slot.querySelector('img'),output=slot.querySelector('.combatSkillStatus'),meter=slot.querySelector('em');
  const passive=isPassive(id),status=info?synergyLabel(id,links):'';
  const notice=skillSynergyNotices.get(id),fired=!!info&&!passive&&!sleeping&&notice?.until>time;
  slot.classList.toggle('need',passive&&!links.ofPassive[id]?.length);
  slot.classList.toggle('combatSkillEmpty',!info);
  slot.classList.toggle('combatSkillPassive',passive);
  slot.classList.toggle('combatSynergyFired',!!fired);
  slot.classList.toggle('combatSkillReady',!!info&&!passive&&!(cd[id]>0));
  meter.hidden=!info||passive;
  const slotLabel=(i+1)+'번 '+(info?info.name+' · 스킬 정보 열기':'빈칸 · 스킬 장착');
  if(slot.getAttribute('aria-label')!==slotLabel)slot.setAttribute('aria-label',slotLabel);
  if(!info){
   if(name.textContent!=='+ 스킬 장착')name.textContent='+ 스킬 장착';
   icon.hidden=true;output.textContent='';meter.style.transform='scaleX(0)';slot.style.removeProperty('--family');return;
  }
  slot.style.setProperty('--family',familyColors[info.family]);
  icon.hidden=false;const art=bookIcon(id);if(icon.src!==art)icon.src=art;
  if(name.textContent!==info.name)name.textContent=info.name;
  const cooldown=cd[id]||0;
  const label=passive?status:fired?notice.label:(cooldown>0?cooldown.toFixed(1)+'초':'준비')+(status?' · '+status:'');
  if(output.textContent!==label)output.textContent=label;
  if(passive)return;
  meter.style.transform='scaleX('+Math.max(0,1-cooldown/skillCooldown(id))+')';
 });
 const states=[];
 if(shieldTime>0)states.push('가드 '+shieldTime.toFixed(1)+'초 · -'+Math.round(shieldCut*100)+'%');
 if(evadeTime>0)states.push('회피');
 if(momentum>0)states.push('기세 '+momentum+'/5 · +'+Math.round(momentum*momentumPer*100)+'%');
 if(awaken>0)states.push('각성 '+awaken.toFixed(1)+'초');
 if(regenTime>0)states.push('회복 '+regenTime.toFixed(1)+'초');
 if(flurryHits>0)states.push('다음 펀치 3연타');
 if(counterBonus>0)states.push('역습 준비');
 if(punchHasteTime>0)states.push('펀치 가속');
 if(champTime>0)states.push('챔피언 라운드 '+champTime.toFixed(1)+'초');
 if(rollCharge>0)states.push('어깨 '+rollCharge+'/6');
 if(waveCharge>0)states.push('충격 '+waveCharge+'/5');
 if(rage>0)states.push('분노 '+rage+'/5');
 if(dashBoostTime>0)states.push('돌진 강화');
 if(evadeBoost>0)states.push('회피 강화');
 if(focusTime>0)states.push('집중 +'+Math.round(focusBonus*100)+'%');
 if(parryTime>0)states.push('패리 자세');
 const marked=mobs.filter(m=>m.mark>0).length;if(marked)states.push('표식 '+marked);
 const opened=mobs.filter(m=>m.open>0).length;if(opened)states.push('빈틈 '+opened);
 setCombatHudText('combatStates',states.join(' · '));
}

const machineNames=['샌드백','바벨','러닝머신'];
const machineStats=['기본 펀치 속도','모든 공격 피해','최대 체력'];
const machineBonus=[5,8,8];
function trainingRate(){return .6+rpg.machines.reduce((sum,level)=>sum+level,0)*.2}
function machinePrice(i){return 15*(rpg.machines[i]+1)**2}
function machineReady(i){return rpg.machines[i]<50&&rpg.training>=machinePrice(i)}
function machineEffect(i,level,next=null){
 return machineStats[i]+' +'+(level*machineBonus[i])+'%'+(next===null?'':' → +'+(next*machineBonus[i])+'%');
}
function renderMachines(){
 const area=$('trainRows');area.innerHTML='<div class="machineIntro"><b>훈련 포인트 <span id="trainingPoints"></span></b><p id="autoReadout"></p><button id="punchBag">샌드백 치기 · 포인트 +1</button><p id="machineFeedback" role="status"></p></div><div id="machineList"></div>';
 $('punchBag').onclick=()=>{
  rpg.training++;rpg.taps++;
  if(!rpg.auto&&rpg.taps>=10){
   rpg.auto=true;
   $('machineFeedback').textContent='자동 훈련 개방 · 초당 '+trainingRate().toFixed(1)+'포인트 획득';
  }
  save();updateMachineReadout();
 };
 machineNames.forEach((name,i)=>{
  const row=document.createElement('article');row.className='machineRow';
  row.innerHTML='<img alt=""><div><strong></strong><small></small></div><button><b></b><small></small></button>';
  row.querySelector('img').src=assets[['uiSandbag','uiBarbell','uiTreadmill'][i]]||assets['equipment'+[80,0,60][i]];
  row.querySelector('button').onclick=()=>{
   if(!machineReady(i))return;
   rpg.training-=machinePrice(i);rpg.machines[i]++;
   const level=rpg.machines[i];
   $('machineFeedback').textContent=name+' 강화 · '+machineEffect(i,level-1,level)+(rpg.auto?' · 초당 '+trainingRate().toFixed(1)+'포인트':'');
   save();updateMachineReadout();
  };
  $('machineList').append(row);
 });updateMachineReadout();
}
function updateMachineReadout(){
 if(!$('trainingPoints'))return;
 $('trainingPoints').textContent=Math.floor(rpg.training).toLocaleString();
 $('autoReadout').textContent=rpg.auto?'자동 훈련 중 · 초당 '+trainingRate().toFixed(1)+'포인트 · 기구 강화 시 초당 0.2포인트 증가':'샌드백 '+Math.min(10,rpg.taps)+' / 10회 · 달성 시 자동 훈련';
 [...$('machineList').children].forEach((row,i)=>{
  const level=rpg.machines[i],price=machinePrice(i),b=row.querySelector('button');
  row.querySelector('strong').textContent=machineNames[i]+' Lv.'+level;
  row.querySelector('small').textContent=machineEffect(i,level,level<50?level+1:null);
  const missing=Math.max(0,Math.ceil(price-rpg.training));
  b.firstChild.textContent=level>=50?'최대 레벨':missing?fmt(price)+'포인트':'강화';
  b.lastChild.textContent=level>=50?'':missing?fmt(missing)+' 부족':fmt(price)+'포인트';
  b.disabled=!machineReady(i);
 });
}
function renderSkins(){
 const area=$('trainRows');area.innerHTML='<p class="resourceLine">스킨 조각 '+rpg.skinShards+'개 · 일반 사냥에서 획득</p>';
 ['기본 복서','청뢰 복서','자홍의 도전자','황금 챔피언'].forEach((name,i)=>{
  const row=document.createElement('article');row.className='skinRow';row.innerHTML='<i></i><div><strong></strong><small></small></div><button></button>';
  setBoxerArt(row.firstChild,i);
  row.querySelector('strong').textContent=name;row.querySelector('small').textContent=i?'스킨 조각 30개로 제작 또는 '+i+'차 전직 보상':'기본 보유';
  const b=row.querySelector('button'),owned=rpg.skins.includes(i)||s.job>=i;
  b.textContent=rpg.skin===i?'사용 중':owned?'사용':rpg.skinShards<30?'조각 '+(30-rpg.skinShards)+'개 부족':'제작 · 조각 30개';
  b.disabled=rpg.skin===i||(!owned&&rpg.skinShards<30);
  b.onclick=()=>{if(b.disabled)return;if(!owned){rpg.skinShards-=30;rpg.skins.push(i)}rpg.skin=i;save();renderTraining()};area.append(row);
 });
}

function passActive(){return rpg.passUntil>Date.now()}
function freeRaids(){return Math.max(0,3+(passActive()?2:0)-rpg.raidUsed)}
function extraRaidLimit(){return passActive()?8:5}
function nextTicket(){return Math.max(1,Math.ceil((ticketInterval-(Date.now()-rpg.ticketAt))/60000))}
function nextTrialGoal(best){
 const next=trialMilestones.find(([damage])=>damage>(best??0));
 return next?'다음 피해 목표 '+dmgFmt(next[0])+' · 인장·조각 각 '+next[1]+'개':'최고 보상 구간 달성';
}
function recordTrial(complete,rewards){
 const score=Number.isFinite(trialDamage)?Math.floor(trialDamage):Number.MAX_VALUE;
 const previous=rpg.trialStandardBest;
 if(!complete){
  rewards.push('중단 피해 '+dmgFmt(score)+' · 기록과 보상은 30초 완주 시 적용',nextTrialGoal(previous));
  return;
 }
 rpg.trialStandardBest=Math.max(previous??0,score);
 const change=previous>0?(score/previous-1).toLocaleString('ko-KR',{style:'percent',maximumFractionDigits:1,signDisplay:'exceptZero'}):score===0?'0%':'—';
 rewards.push('30초 기록 '+dmgFmt(score)+(previous===null?' · 첫 기록':score>previous?' · 신기록':''));
 if(previous!==null)rewards.push('이전 최고 '+dmgFmt(previous)+' · 변화 '+change);
 let amount=3;
 for(const [damage,bonus] of trialMilestones){if(score<damage)break;amount=bonus}
 rpg.rubies+=10;rpg.tokens+=amount;
 rewards.push('이계 인장 +'+amount,'루비 +10',rewardShards(amount),nextTrialGoal(rpg.trialStandardBest));
}
function contentFacts(rows){
 const facts=Object.assign(document.createElement('dl'),{className:'contentFacts'});
 for(const [name,value] of rows){
  const item=document.createElement('div');
  item.append(Object.assign(document.createElement('dt'),{textContent:name}),Object.assign(document.createElement('dd'),{textContent:value}));
  facts.append(item);
 }
 return facts;
}
function contentCard(title,text,icon,art,details){
 const card=document.createElement('article');card.className='contentCard';card.innerHTML='<img alt=""><div><h3></h3><p></p><div class="contentActions"></div></div>';
 const description=card.querySelector('p');
 card.firstChild.src=assets[art]||assets[icon]||assets['equipment'+icon];card.querySelector('h3').textContent=title;description.textContent=text;
 if(details){
  card.classList.add('contentModeCard');
  if(details.reward)description.before(Object.assign(document.createElement('p'),{className:'contentReward',textContent:details.reward}));
  description.before(contentFacts(details.conditions));
 }
 $('contentBody').append(card);
 return card.querySelector('.contentActions');
}
function actionButton(parent,label,click,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=click;parent.append(b);return b}
let contentMode='content';
function dungeonForgeClaimsLeft(){return dungeonForgeClaimLimit-rpg.dungeonForgeClaims}
function dungeonForgeQuotaText(){
 const left=dungeonForgeClaimsLeft();
 if(left)return '이번 챕터 제련석 보상 '+left+'회 남음';
 const next=rpg.dungeonClaims.findIndex((n,i)=>i>=chapterNo()&&n<dungeonForgeClaimLimit);
 return next<0?'남은 챕터 제련석 보상 소진':next===chapterNo()?'다음 챕터에서 제련석 보상 재개':(next+1)+'장에서 제련석 보상 재개';
}
const encounterSeconds={raid:90,dungeon:60,trial:trialDuration,dummy:30};
function isDungeonMode(kind){return kind==='dungeon'||kind==='raid'}
function dungeonHighest(kind){return rpg.dungeonBests[kind].findLastIndex(seconds=>seconds!==null)+1}
function unlockedTier(kind){return Math.min(dungeonTiers[kind].length,dungeonHighest(kind)+1)}
function nextBreakthrough(high,total){
 const next=(Math.floor(high/dungeonBlockSize)+1)*dungeonBlockSize;
 return high>=3&&next<=total?next:0;
}
function breakthroughTarget(kind){return nextBreakthrough(dungeonHighest(kind),dungeonTiers[kind].length)}
function canEnterTier(kind,tier){
 return Number.isInteger(tier)&&tier>0&&(tier<=unlockedTier(kind)||tier===breakthroughTarget(kind));
}
// Do not move to a harder fight just because the previous one was won.
let dungeonTab='dungeon';
const dungeonSelection={dungeon:rpg.dungeonLast.dungeon||1,raid:rpg.dungeonLast.raid||1};
function encounterTier(){return dungeonTiers[mode][field.tier-1]}
function raidFocusOptions(){
 return [...new Set([...equipped(),...skillData.keys()])].filter(id=>id!=null&&skillOpen(id)&&!skillLevelCapped(id));
}
function raidFocusId(){
 const id=Object.hasOwn(rpg,'raidFocus')?skillData.findIndex(skill=>skill.key===rpg.raidFocus):focusedSkill();
 return id!==null&&id>=0&&skillOpen(id)&&!skillLevelCapped(id)?id:null;
}
function setRaidFocus(id){
 if(id!==null&&!raidFocusOptions().includes(id))return;
 rpg.raidFocus=id===null?null:skillData[id].key;
 save();
}
function dungeonRewards(kind,tier){
 const block=Math.floor(tier/dungeonBlockSize);
 const first=isBreakthrough(tier)&&block>rpg.dungeonFirsts[kind];
 if(kind==='raid')return {stones:raidForgeStones,rubies:20,metal:0,shards:tier<=3?4+2*tier:7+tier,
  focusCount:block?Math.floor(2*tier/dungeonBlockSize):0,firstStones:first?5:0,metalGain:0,boost:0};
 const base=chapterRewards(),boost=5*Math.max(block,rpg.dungeonFirsts.dungeon);
 // Raise the rate by 20 points per tier during 6–10. Keep the gain, not the slope, beyond 10.
 const rate=100+20*Math.min(tier-1,2)+5*Math.max(0,tier-3)+15*clamp(tier-5,0,5);
 const metal=Math.round(base.metal*(rate+boost)/100);
 return {stones:dungeonForgeClaimsLeft()?dungeonForgeStones:0,rubies:0,
  metal,shards:base.shards+Math.min(tier-1,2)+block,
  focusCount:0,firstStones:0,boost,metalGain:first?metal-Math.round(base.metal*(rate+boost-5)/100):0};
}
function dungeonStones(reward){return reward.stones+reward.firstStones}
function stoneBreakdown(reward){return '기본 '+reward.stones+' + 첫 돌파 '+reward.firstStones}
function dungeonGoal(kind,tier){
 const reward=dungeonRewards(kind,tier);
 if(kind==='raid'){
  const id=raidFocusId();
  if(id===null||!reward.focusCount)return '';
  const need=skillUpgradePrice(id),have=rpg.shards[id];
  return skillData[id].name+' · '+(have>=need?'지금 강화 가능':have+' → '+(have+reward.focusCount)+' / '+need+'개 보장');
 }
 const slot=valid(s.worn[slotUiSlot])?slotUiSlot:s.worn.findIndex(valid);
 if(slot<0)return '';
 const wins=Math.ceil((slotCost(slot)-s.material)/reward.metal);
 return slots[slot]+' +'+(slotLevel(slot)+1)+' 강화 · '+(wins>0?'최대 '+fmt(wins)+'승 필요':'지금 가능');
}
function restoreDungeonFarm(raw,total){
 const samples={};
 if(typeof raw?.key==='string'&&raw.key.length<1024){
  for(let tier=1;tier<=total;tier++){
   const list=raw.samples?.[tier];
   if(Array.isArray(list))samples[tier]=list.slice(-6).filter(t=>Number.isFinite(t)&&t!==0&&Math.abs(t)<=120);
  }
  return {key:raw.key,samples};
 }
 return {key:'',samples};
}
function farmKey(){
 // Times recorded against the previous enemy HP curve cannot rank the new fights.
 return JSON.stringify([2,stats.map(stat=>s[stat.key]),s.worn,rpg.slotLevels,rpg.machines,rpg.prestigePoints,
  equipped().map(id=>id==null?null:[id,rpg.skillLevels[id]])]);
}
// Negative times are unsuccessful attempts. Compare current metal rates, excluding first rewards.
function recommendedFarm(){
 const farm=rpg.dungeonFarm;
 if(farm.key!==farmKey())return 0;
 let choice=0,rate=0;
 for(const [key,times] of Object.entries(farm.samples)){
  const wins=times.filter(t=>t>0).length,tier=Number(key);
  if(wins<3||!rpg.dungeonBests.dungeon[tier-1])continue;
  const value=dungeonRewards('dungeon',tier).metal*wins/times.reduce((sum,t)=>sum+Math.abs(t),0);
  if(value>rate){rate=value;choice=tier}
 }
 return choice;
}
let farmResultAt=null;
function recordFarm(tier,won,seconds){
 const runtime=(performance.now()-field.farmStart)/1000;
 if(!field.farmKey||sleeping||runtime>seconds+5||field.farmKey!==farmKey())return;
 if(rpg.dungeonFarm.key!==field.farmKey)rpg.dungeonFarm={key:field.farmKey,samples:{}};
 const samples=rpg.dungeonFarm.samples,times=samples[tier]??=[];
 times.push((won?1:-1)*(Math.max(seconds,runtime)+field.farmGap));
 if(times.length>6)times.shift();
 farmResultAt={at:performance.now(),tier};
}
function gateRewardText(reward){
 if(reward.firstStones)return '제련석 총 '+dungeonStones(reward)+'개 · 조각 '+reward.focusCount+'개 지정';
 if(reward.metalGain)return '첫 돌파 · 모든 단계 기본 금속 +5%';
 return '';
}
function nextRewardText(kind,tier){
 if(tier>=dungeonTiers[kind].length)return '';
 const current=dungeonRewards(kind,tier),next=dungeonRewards(kind,tier+1);
 const gate=gateRewardText(next);
 if(gate)return (tier+1)+'단계 · '+gate;
 const metal=next.metal-current.metal;
 const focus=next.focusCount-current.focusCount;
 return (tier+1)+'단계 · '+[metal?'금속 조각 +'+metal:'',next.shards>current.shards?'스킬 조각 +'+(next.shards-current.shards):'',
  focus?'지정 가능 +'+focus+'개':''].filter(Boolean).join(' · ');
}
function hasHeavySkill(){return equipped().some(id=>id!=null&&isActive(id)&&isFam(skillData[id],'강타'))}
function openEncounterSkills(kind){
 if(contentWindow.open)contentWindow.close();
 openSkillBook({coach:kind});
}
function openDungeonTier(kind,tier){
 dungeonSelection[kind]=canEnterTier(kind,tier)?tier:unlockedTier(kind);
 openContentEntry('dungeon',kind==='raid'?'raidEntry':'materialDungeonEntry');
}
function openContentEntry(action,id){
 const tab=id==='raidEntry'?'raid':'dungeon';
 openHud(action,tab);
 const entry=$(id);
 if(!entry)return;
 const card=entry.closest('article');
 const focus=entry.disabled?card.querySelector('#dungeonChoose,h3'):entry;
 if(focus.tagName==='H3')focus.tabIndex=-1;
 focus.focus({preventScroll:true});
 if(action==='dungeon')focus.scrollIntoView({block:'nearest'});
 else card.scrollIntoView({block:'start'});
 if(id==='prestigeEntry'&&!rpg.tips.includes('prestige'))rpg.tips.push('prestige');
 if(id==='dummyEntry'&&!rpg.tips.includes('dummy'))rpg.tips.push('dummy');
}
function dungeonTime(seconds){return seconds.toFixed(2)+'초'}
let dungeonPage='main',dungeonBandFirst=1,dungeonPreview=0,pendingRaidTier=0;
let dungeonDisplayKey='';
contentWindow.addEventListener('close',()=>{pendingRaidTier=0});
function dungeonNode(tag,className,textContent=''){
 return Object.assign(document.createElement(tag),{className,textContent});
}
// A running street fight can change rewards. Keep the picker and its focus intact between changes.
function dungeonViewKey(){
 const raid=dungeonTab==='raid';
 const state=[chapterNo(),dungeonForgeClaimsLeft(),freeRaids(),raidFocusId()];
 if(dungeonPage==='details')state.push(s.material,rpg.rubies,rpg.forgeStones,rpg.raidExtra,passActive(),rpg.shards[raidFocusId()]);
 if(!raid&&(dungeonPage==='choose'||dungeonPage==='details'))state.push(recommendedFarm());
 return state.join('|');
}
function dungeonNeedsRefresh(){
 return !pendingRaidTier&&document.activeElement?.tagName!=='SELECT'&&dungeonDisplayKey!==dungeonViewKey();
}
function showDungeonPage(page,focusId){
 pendingRaidTier=0;
 dungeonPage=page;
 $('contentBody').scrollTop=0;
 renderContent();
 if(focusId)$(focusId)?.focus({preventScroll:true});
}
function selectDungeonTier(kind,tier){
 if(!canEnterTier(kind,tier)){
  dungeonPreview=tier;
  showDungeonPage('preview','contentClose');
  return;
 }
 const changed=dungeonTab!==kind;
 dungeonTab=kind;
 dungeonSelection[kind]=tier;
 showDungeonPage('main',changed?(kind==='raid'?'raidTab':'materialTab'):'dungeonChoose');
}
function dungeonTierName(tier){return tier+'단계'+(isBreakthrough(tier)?' 돌파전':'')}
function skippedTiers(high,tier){
 if(tier<=high+1)return '';
 return (high+1)+(tier>high+2?'~'+(tier-1):'')+'단계';
}
function gateChoice(kind,tier){
 const skip=skippedTiers(dungeonHighest(kind),tier);
 return skip?skip+' 생략 가능':'첫 돌파 도전';
}
function dungeonUnlockText(kind,tier){
 if(isBreakthrough(tier))return Math.max(3,tier-dungeonBlockSize)+'단계 승리 시 바로 도전 가능';
 const end=Math.ceil(tier/dungeonBlockSize)*dungeonBlockSize;
 const shortcut=tier-1>Math.max(3,end-dungeonBlockSize)&&end<=dungeonTiers[kind].length?' 또는 '+end+'단계':'';
 return (tier-1)+'단계'+shortcut+' 승리 시 해금';
}
function dungeonIcon(name){
 const img=dungeonNode('img','ico');
 img.src=assets[name];
 img.alt='';
 return img;
}
const dungeonArt=(()=>{
 const icons={
  clock:'<circle cx="12" cy="13" r="8.5"/><path d="M12 8v5l3 2M9 2h6m4 3 2 2"/>',
  arrow:'<path d="m5 9 7 7 7-7"/>',
  crown:'<path fill="currentColor" stroke="none" d="m2 6 6 4 4-7 4 7 6-4-2 12H4zM4 19h16v2H4z"/>',
  medal:'<path fill="#e8a638" stroke="none" d="M4 2h16v4h3v6l-3 3h-5l-2 2v3h5v2H6v-2h5v-3l-2-2H4l-3-3V6h3z"/><path stroke="none" fill="#ffe594" d="M6 3h12v8l-4 4h-4l-4-4z"/><path stroke="none" fill="#83511e" d="M3 8h2v4H3zm16 0h2v4h-2zM12 5l1.3 2.6 3 .4-2.2 2 .6 3-2.7-1.5L9.3 13l.6-3-2.2-2 3-.4z"/>'
 };
 const svg=(name,size=17)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+icons[name]+'</svg>';
 function fighter(art,x,y,size,side,pose,z,crown=false){
  const pos=(pose%4*100/3)+'% '+(Math.floor(pose/4)*50)+'%';
  return '<i class="fighter" data-art="'+art+'" style="--x:'+x+'%;--y:'+y+'%;--sz:'+size+';--face:'+side+';--pos:'+pos+';--z:'+z+'">'+(crown?'<span class="crown">'+svg('crown',16)+'</span>':'')+'</i>';
 }
 function banner(kind,tier){
  const raid=kind==='raid',gate=isBreakthrough(tier);
  const cast=raid?fighter('raidGuard',14,25,24,1,2,1)+fighter('raidOpener',24,-1,24,1,1,3)+fighter('hero',41,6,30,1,4,4)+fighter('boss',72,4,38,-1,0,2,gate):
   fighter('school',74,24,24,-1,0,1)+fighter('hood',57,18,22,-1,1,2)+fighter('hero',28,2,30,1,4,5)+fighter('school',84,1,23,-1,0,4)+fighter('hood',62,-4,gate?30:25,-1,0,5,gate);

  const scene=dungeonNode('div','banner');
  scene.style.backgroundImage='url('+assets[raid?'arenaRaid':'arenaDungeon']+')';
  scene.innerHTML='<div class="floor" aria-hidden="true">'+cast+'</div><div class="mission">'+
   (raid?'골든 챔피언 처치':'4무리 32명 처치')+'<span>'+svg('clock',15)+encounterSeconds[kind]+'초</span></div>';
  for(const sprite of scene.querySelectorAll('[data-art]'))sprite.style.setProperty('--art','url('+assets[sprite.dataset.art]+')');
  return scene;
 }
 return {svg,banner};
})();
function dungeonLoot(card,kind,tier,details=false){
 const raid=kind==='raid',reward=dungeonRewards(kind,tier),best=rpg.dungeonBests[kind][tier-1];
 const loot=dungeonNode('section','loot');
 if(details){
  const link=actionButton(loot,'',()=>showDungeonPage('details',raid?'raidSkills':'materialSkills'));
  link.id='dungeonDetails';
  const status=best===null?'첫 도전':isBreakthrough(tier)?'첫 돌파 완료':'반복 도전';
  const subtitle=raid&&!freeRaids()?'상세 · 추가 입장':status+' · 상세';
  link.append(dungeonNode('strong','','클리어 보상'),dungeonNode('small','',subtitle+' ›'));
 }else loot.append(dungeonNode('strong','','클리어 보상'));
 const items=dungeonNode('div','items');
 for(const [key,asset,label] of [['metal','uiMetal','금속 조각'],['stones','uiForge','제련석'],['rubies','uiRuby','루비'],['shards','uiSkills','스킬 조각']]){
  const amount=key==='stones'?dungeonStones(reward):reward[key];
  if(!amount)continue;
  const item=dungeonNode('div','item');
  item.append(dungeonIcon(asset),dungeonNode('small','',label),dungeonNode('b','',amount));
  items.append(item);
 }
 loot.append(items);
 if(reward.firstStones||reward.metalGain){
  const bonus=dungeonNode('div','bonus');
  bonus.innerHTML=dungeonArt.svg('crown',18);
  if(raid)bonus.append('제련석 총 '+dungeonStones(reward)+'개 · '+stoneBreakdown(reward));
  else{
   const effect=dungeonNode('div','','첫 돌파 · 모든 단계 기본 금속 +5%');
   effect.append(dungeonNode('small','','이번 보상부터 적용 · '+(reward.metal-reward.metalGain)+' → '+reward.metal+'개'));
   bonus.append(effect);
  }
  loot.append(bonus);
 }else if(!raid&&rpg.dungeonFirsts.dungeon){
  loot.append(dungeonNode('small','tierGain','모든 단계 기본 금속 +'+(rpg.dungeonFirsts.dungeon*5)+'% 적용 중'));
 }
 card.append(loot);
}
function renderRaidFocus(card,reward){
 const group=dungeonNode('div','focus'),label=dungeonNode('label','','조각 지정');
 const select=dungeonNode('select',''),focus=raidFocusId();
 select.id='raidFocus';
 const choices=raidFocusOptions(),worn=new Set(equipped());
 select.add(new Option(choices.length?'지정 안 함':'지정 가능한 스킬 없음',''));
 select.disabled=!choices.length;
 for(const active of [true,false]){
  const section=document.createElement('optgroup');
  section.label=active?'장착 중':'미장착';
  for(const id of choices){
   if(worn.has(id)===active)section.append(new Option(skillData[id].name+' Lv.'+rpg.skillLevels[id],id));
  }
  if(section.childElementCount)select.append(section);
 }
 select.value=focus===null?'':String(focus);
 select.onchange=()=>{
  setRaidFocus(select.value===''?null:Number(select.value));
  explain();
 };
 const caption=dungeonNode('small','');
 caption.id='raidAllocation';
 select.setAttribute('aria-describedby',caption.id);
 caption.setAttribute('aria-live','polite');
 const explain=()=>{
  const chosen=raidFocusId();
  caption.textContent=chosen===null?(choices.length?reward.shards+'개 중 '+reward.focusCount+'개 지정 가능 · 미지정 시 무작위 1종':'무작위 스킬 1종에 '+reward.shards+'개 지급'):
   skillData[chosen].name+' '+reward.focusCount+'개 확정 · 무작위 '+(reward.shards-reward.focusCount)+'개';
 };
 explain();
 label.append(select);
 group.append(label,caption);
 card.append(group);
}
function dungeonHome(card,kind,tier){
 const raid=kind==='raid',tabs=dungeonNode('div','tabs');
 tabs.setAttribute('role','group');
 tabs.setAttribute('aria-label','던전 종류');
 for(const [mode,id,title,art] of [['dungeon','materialTab','재료 던전','cardDungeon'],['raid','raidTab','파티 레이드','cardRaid']]){
  const tab=actionButton(tabs,title,()=>{if(kind!==mode)selectDungeonTier(mode,dungeonSelection[mode])});
  tab.id=id;
  tab.prepend(dungeonIcon(art));
  tab.setAttribute('aria-pressed',String(kind===mode));
 }
 card.append(tabs);
 const picker=actionButton(card,'',()=>{
  showDungeonPage('choose');
  const choices=$('contentBody').querySelector('.options');
  (choices.querySelector('[aria-pressed=true]')||choices.firstElementChild).focus({preventScroll:true});
 });
 picker.id='dungeonChoose';
 picker.className='picker';
 const hint=dungeonNode('span','',' 단계 변경 ');
 hint.insertAdjacentHTML('beforeend',dungeonArt.svg('arrow',16));
 if(isBreakthrough(tier))picker.innerHTML=dungeonArt.svg('medal',23);
 const title=dungeonNode('strong','',dungeonTierName(tier));
 const gate=breakthroughTarget(kind);
 if(gate){
  const skip=skippedTiers(dungeonHighest(kind),gate);
  if(tier!==gate)title.append(dungeonNode('small','',gate+'단계 돌파전도 열려 있어요'));
  else if(skip)title.append(dungeonNode('small','',skip+' 건너뛰고 바로 도전'));
 }
 picker.append(title,hint);
 card.append(dungeonArt.banner(kind,tier));
 dungeonLoot(card,kind,tier,true);
 if(!raid){
  const entry=actionButton(card,tier+'단계 무료 입장',()=>startEncounter(kind,false,tier));
  entry.id='materialDungeonEntry';
  entry.className='go';
  return;
 }
 const reward=dungeonRewards(kind,tier),free=freeRaids();
 if(reward.focusCount)renderRaidFocus(card,reward);
 const start=dungeonNode('div','end'),actions=dungeonNode('div','actions');
 const entry=actionButton(actions,free?tier+'단계 무료 입장 · '+free+'회 남음':'무료 입장 소진',()=>startEncounter(kind,false,tier),!free);
 entry.id='raidEntry';
 entry.className='go';
 actionButton(actions,'무료 연습',()=>startEncounter(kind,false,tier,true)).id='raidPractice';
 start.append(dungeonNode('small','','정식 입장은 실패·포기 시에도 1회 차감'),actions,
  dungeonNode('small','','연습은 보상과 기록에 포함되지 않아요.'));
 card.append(start);
}
function dungeonOption(parent,kind,tier,id,status,detail=''){
 const button=actionButton(parent,'',()=>selectDungeonTier(kind,tier));
 const selected=tier===dungeonSelection[kind],locked=!canEnterTier(kind,tier);
 button.id=id;
 button.dataset.tier=tier;
 button.dataset.state=locked?'locked':isBreakthrough(tier)?'gate':'normal';
 button.setAttribute('aria-pressed',String(selected));
 if(detail){
  const info=dungeonNode('span','',dungeonTierName(tier));
  info.append(dungeonNode('small','',detail));
  button.append(info,dungeonNode('b','',status));
 }else{
  button.append(dungeonNode('strong','',dungeonTierName(tier)),dungeonNode('small','',status));
 }
}
function dungeonChoices(card,kind,tier,title){
 const raid=kind==='raid',high=dungeonHighest(kind),total=dungeonTiers[kind].length;
 const top=dungeonNode('div','topline',title);
 top.prepend(dungeonIcon(raid?'cardRaid':'cardDungeon'));
 top.append(dungeonNode('small','',(high?'최고 '+high+'단계':'첫 도전')+' / '+total));
 const rows=dungeonNode('div','options');
 const farm=raid?0:recommendedFarm(),recent=farm||rpg.dungeonLast[kind],next=unlockedTier(kind),gate=breakthroughTarget(kind);
 const row=(level,id,status)=>{
  const r=dungeonRewards(kind,level);
  const shards='스킬 조각 '+r.shards+'개'+(r.focusCount?' 중 '+r.focusCount+'개 지정':'');
  const detail=gateRewardText(r)||(raid?shards:'금속 '+r.metal+'개 · 조각 '+r.shards+'개');
  dungeonOption(rows,kind,level,id,status,detail);
 };
 if(recent)row(recent,'dungeonQuick',farm?'수급 추천':'최근 승리');
 if(next!==recent&&next!==gate)row(next,'dungeonQuickNext',high===total?'최종 단계':high?'다음 단계':'첫 도전');
 if(gate)row(gate,'dungeonBreak',gateChoice(kind,gate));
 card.append(top,dungeonArt.banner(kind,tier),rows);
 const all=actionButton(card,'전체 '+total+'단계 보기',()=>{
  dungeonBandFirst=Math.floor((tier-1)/dungeonBlockSize)*dungeonBlockSize+1;
  showDungeonPage('all','dungeonBand');
 });
 all.id='dungeonAll';
 all.className='all';
}
function dungeonList(card,kind){
 const total=dungeonTiers[kind].length,high=dungeonHighest(kind);
 const label=dungeonNode('label','','단계 구간'),band=dungeonNode('select','');
 band.id='dungeonBand';
 for(let start=1;start<=total;start+=dungeonBlockSize){
  band.add(new Option(start+'–'+Math.min(start+dungeonBlockSize-1,total)+'단계',start));
 }
 band.value=String(dungeonBandFirst);
 band.onchange=()=>{
  dungeonBandFirst=Number(band.value);
  showDungeonPage('all','dungeonBand');
 };
 const list=dungeonNode('div','list');
 for(let i=dungeonBandFirst;i<dungeonBandFirst+dungeonBlockSize&&i<=total;i++){
  const time=rpg.dungeonBests[kind][i-1];
  let label='미도전';
  if(!canEnterTier(kind,i))label='잠김 · 보상 보기';
  else if(i===breakthroughTarget(kind))label=gateChoice(kind,i);
  else if(i===high+1)label='다음 단계';
  else if(time!==null)label=(time<=dungeonMedalTime(kind)?'금메달':'클리어')+' · '+dungeonTime(time);
  dungeonOption(list,kind,i,'dungeonLevel'+i,label);
 }
 label.append(band);
 card.append(label,list);
 const back=actionButton(card,'추천 단계로 돌아가기',()=>showDungeonPage('choose','dungeonAll'));
 back.id='dungeonBack';
 back.className='all';
}
function raidExtras(card,tier){
 const extra=Math.max(0,extraRaidLimit()-rpg.raidExtra);
 const area=dungeonNode('section','tierExtras');
 area.append(dungeonNode('span','','추가 입장 '+extra+'회 남음 · 실패·포기 시에도 루비 100개 차감'));
 const pay=actionButton(area,tier+'단계 추가 입장 · 루비 100개',()=>{
  pendingRaidTier=tier;
  renderContent();
  $('raidPaidCancel').focus();
 },rpg.rubies<100||!extra||pendingRaidTier===tier);
 pay.id='raidPaidEntry';
 if(pendingRaidTier===tier){
  const confirm=dungeonNode('div','tierActions');
  actionButton(confirm,'취소',()=>{
   pendingRaidTier=0;
   renderContent();
   $('raidPaidEntry').focus({preventScroll:true});
  }).id='raidPaidCancel';
  actionButton(confirm,'루비 100개 사용',()=>{
   if(pendingRaidTier!==tier||dungeonTab!=='raid'||dungeonSelection.raid!==tier)return;
   pendingRaidTier=0;
   startEncounter('raid',true,tier);
  },rpg.rubies<100||!extra).id='raidPaidConfirm';
  area.append(confirm);
 }
 const until=passActive()?new Date(rpg.passUntil).toLocaleDateString('ko-KR')+'까지 적용 중':'30일간 적용';
 area.append(dungeonNode('span','','월정액 · '+until+'\n일일 제련석 +'+monthlyStones+'개 · 무료 입장 +2회 · 추가 입장 한도 +3회'));
 actionButton(area,'월정액 보기',()=>{contentWindow.close();openPassShop()});
 card.append(area);
}
function dungeonDetails(card,kind,tier){
 const raid=kind==='raid',reward=dungeonRewards(kind,tier),high=dungeonHighest(kind);
 const best=rpg.dungeonBests[kind][tier-1],medal=dungeonMedalTime(kind);
 const medals=rpg.dungeonBests[kind].filter(t=>t!==null&&t<=medal).length;
 const title=dungeonNode('div','topline',dungeonTierName(tier));
 title.append(dungeonNode('small','',best===null?'첫 도전':'최고 '+dungeonTime(best)));
 card.append(title,contentFacts([['제련석',fmt(rpg.forgeStones)],['금속 조각',fmt(s.material)],['루비',fmt(rpg.rubies)]]));
 const lines=dungeonNode('section','tierNotes');
 lines.append(dungeonNode('span','','금메달 '+medals+'개 · '+medal+'초 이내 클리어'));
 if(high&&high!==tier){
  const before=dungeonRewards(kind,high),diff=[];
  for(const [key,name] of [['metal','금속'],['shards','스킬 조각']]){
   const n=reward[key]-before[key];
   if(n)diff.push(name+' '+(n>0?'+':'')+n);
  }
  if(diff.length)lines.append(dungeonNode('span','','최고 '+high+'단계 대비 · '+diff.join(' · ')));
 }
 if(raid){
  if(reward.focusCount){
   lines.append(dungeonNode('span','','매 승리마다 조각 '+reward.shards+'개 중 '+reward.focusCount+'개를 지정할 수 있어요. 나머지는 무작위 스킬 한 종류에 지급되며 지정한 스킬과 같을 수 있어요.'));
  }else lines.append(dungeonNode('span','',dungeonBlockSize+'단계부터 스킬 조각 지정 가능'));
 }else{
  lines.append(dungeonNode('span','',dungeonForgeQuotaText()));
  if(rpg.dungeonFirsts.dungeon)lines.append(dungeonNode('span','','돌파 누적 · 기본 금속 +'+5*rpg.dungeonFirsts.dungeon+'% 적용 중'));
  const farm=recommendedFarm();
  lines.append(dungeonNode('span','',farm?'최근 분당 금속 수급 1위 · '+farm+'단계':'같은 성장 상태와 편성으로 한 단계에서 3승하면 금속 수급에 유리한 단계를 추천합니다.'));
 }
 const goal=dungeonGoal(kind,tier);
 if(goal)lines.append(dungeonNode('strong','tierGain',goal));
 const tip=raid?(hasHeavySkill()?'강타 장착 · 빈틈에 피니시':'강타 미장착 · 피니시 불가'):
  (isBreakthrough(tier)?'마지막 무리의 정예를 처치하세요.':'돌진과 휩쓸기로 무리를 빠르게 처치하세요.');
 const plan=dungeonNode('div','tierPlan');
 plan.append(dungeonNode('span','',tip));
 actionButton(plan,'스킬 편성',()=>openEncounterSkills(kind)).id=raid?'raidSkills':'materialSkills';
 card.append(lines,plan);
 if(raid){
  card.append(dungeonNode('small','','무료 입장 '+freeRaids()+'회 남음 · 한국 시간 0시 충전'));
  raidExtras(card,tier);
 }
}
function renderDungeons(){
 const card=dungeonNode('article','dungeonMenu');
 const kind=dungeonTab,high=dungeonHighest(kind),title=kind==='raid'?'파티 레이드':'재료 던전';
 const tier=dungeonPage==='preview'?dungeonPreview:dungeonSelection[kind];
 card.dataset.dungeon=kind;
 card.dataset.tier=tier;
 const pages={main:'던전',choose:'난이도 선택',all:'전체 단계',preview:'잠긴 단계',details:'보상 상세'};
 $('contentTitle').textContent=pages[dungeonPage];
 $('dungeonStatus').textContent=dungeonPage==='main'?(high?'최고 '+high+'단계':'첫 도전'):title;
 if(dungeonPage!=='main')$('contentClose').textContent=['choose','all'].includes(dungeonPage)?'취소':'돌아가기';
 switch(dungeonPage){
  case 'main':dungeonHome(card,kind,tier);break;
  case 'choose':dungeonChoices(card,kind,tier,title);break;
  case 'all':dungeonList(card,kind);break;
  case 'details':dungeonDetails(card,kind,tier);break;
  case 'preview':{
   const locked=dungeonNode('div','preview');
   locked.append(dungeonNode('strong','',dungeonTierName(tier)),dungeonNode('span','',dungeonUnlockText(kind,tier)));
   card.append(dungeonArt.banner(kind,tier),locked);
   dungeonLoot(card,kind,tier);
   const count=dungeonRewards(kind,tier).focusCount;
   if(count)card.append(dungeonNode('small','','스킬 조각 '+count+'개 지정 가능'));
   break;
  }
 }
 $('contentBody').append(card);
 dungeonDisplayKey=dungeonViewKey();
}
function renderDungeonResult(target,report){
 const {kind,tier,won,practice,seconds,best}=report;
 const card=Object.assign(document.createElement('span'),{className:'dungeonReport'});
 const line=(className,textContent)=>{
  if(textContent)card.append(Object.assign(document.createElement('span'),{className,textContent}));
 };
 const official=won&&!practice;
 const status=practice?'무료 연습':won?'클리어':'도전 종료';
 const heading=Object.assign(document.createElement('strong'),{className:'dungeonTime',textContent:tier+'단계'+(isBreakthrough(tier)?' 돌파전':'')+' · '+status});
 heading.append(Object.assign(document.createElement('b'),{textContent:dungeonTime(seconds)}));
 card.append(heading);
 if(report.failure)line('dungeonFailure',report.failure);
 if(official&&best===null)line('dungeonBest',report.first?'첫 돌파 성공'+report.unlocked:'첫 클리어 · 최고 기록 달성');
 if(report.skipped)line('dungeonDetail',report.skipped+' 미도전 · 나중에 도전 가능');
 if(best!==null){
  const faster=official&&seconds<best;
  const delta=faster?' · '+dungeonTime(best-seconds)+' 단축':'';
  line(faster?'dungeonBest':'dungeonDetail',(faster?'이전 최고 ':'최고 기록 ')+dungeonTime(best)+delta);
 }
 if(official){
  const goal=dungeonMedalTime(kind),gold=Math.min(best??Infinity,seconds)<=goal;
  line(gold?'dungeonMedal':'dungeonDetail',gold?(best!==null&&best<=goal?'금메달 보유':'금메달 획득')+' · '+goal+'초 이내':'금메달 목표 · '+goal+'초 이내');
 }
 if(kind==='raid'){
  line('dungeonDetail','돌진 차단 '+report.blocks+'회 · 빈틈 유도 '+report.openings+'회\n내 피니시 '+report.finishers+'회 · 피해 '+dmgFmt(report.finisherDamage));
 }else{
  line('dungeonDetail','최대 동시 처치 '+report.multi+'마리');
 }
 if(practice)line('dungeonDetail','무료 연습 · 보상, 기록, 퀘스트 제외');
 if(official)appendResultRewards(card,'클리어 보상',report.rows);
 line('dungeonBest',report.bonus);
 line('dungeonDetail',report.quota);
 line('dungeonAdvice',report.tip);
 line('dungeonNext',report.nextReward);
 target.replaceChildren(card);
}
function renderContent(){
 resetDaily();
 $('contentTitle').textContent=field?'도전 중':contentMode==='dungeon'?'던전':'콘텐츠';
 const wallet=$('contentWallet'),body=$('contentBody'),scroll=contentWindow.open?body.scrollTop:0;
 const controls='button,h3,select';
 const focused=[...body.querySelectorAll(controls)].indexOf(document.activeElement);
 const dungeon=contentMode==='dungeon';
 const browsing=dungeon&&!field;
 contentWindow.classList.toggle('dungeonBrowser',browsing);
 $('dungeonStatus').hidden=!browsing;
 $('contentClose').textContent='확인';
 wallet.hidden=browsing;
 decorateIcon($('contentTitle'),dungeon?'uiDungeon':'uiContent');
 if(!browsing)wallet.replaceChildren(contentFacts(dungeon?[
  ['제련석',fmt(rpg.forgeStones)],['금속 조각',fmt(s.material)],['루비',fmt(rpg.rubies)]
 ]:[
  ['도전 티켓',rpg.tickets+' / '+ticketCapacity],['제련석',fmt(rpg.forgeStones)],['이계 인장',fmt(rpg.tokens)]
 ]));
 body.replaceChildren();
 const restorePosition=()=>{
  body.scrollTop=scroll;
  const target=body.querySelectorAll(controls)[focused];
  if(target?.tagName==='H3')target.tabIndex=-1;
  target?.focus({preventScroll:true});
 };
 if(field){
  const actions=contentCard('도전 진행 중','지금 나가면 이번 도전이 종료됩니다.',116,{raid:'cardRaid',dungeon:'cardDungeon',trial:'cardTrial',dummy:'cardDummy'}[mode],{
   conditions:[['남은 시간',Math.max(0,Math.ceil(encounterRemaining))+'초']]
  });
  actionButton(actions,'계속 도전',()=>contentWindow.close());
  actionButton(actions,'도전 포기',()=>{contentWindow.close();finishEncounter(false)}).classList.add('contentSecondary');
  restorePosition();return;
 }
 if(dungeon){
  renderDungeons();
  restorePosition();
  return;
 }
 const trialDetails=[
  '내 최고 기록 '+(rpg.trialStandardBest===null?'없음':dmgFmt(rpg.trialStandardBest)),
  nextTrialGoal(rpg.trialStandardBest),
  '티켓은 시간당 1장 충전됩니다.',
  rpg.trialBest?'이전 규칙 최고 '+dmgFmt(rpg.trialBest):''
 ];
 let a=contentCard('한계 돌파 · 정규 이벤트',trialDetails.filter(Boolean).join('\n'),96,'cardTrial',{
  conditions:[['보유 티켓',rpg.tickets+' / '+ticketCapacity+'장'],['다음 충전',rpg.tickets>=ticketCapacity?'충전 완료':nextTicket()+'분']],
  reward:'30초 완주 보상  루비 10 · 이계 인장 · 스킬 조각'
 });
 actionButton(a,'티켓 1장 · 도전',()=>startEncounter('trial'),rpg.tickets<=0);
 a=contentCard('승급 · 챔피언 벨트','이번 진행 최고 '+stageLabel(rpg.runMax)+' · '+stageLabel(prestigeOpenAt)+'부터 승급 가능\n벨트 '+(rpg.prestigePoints||0)+'개 · 공격·체력·골드 ×'+fmtMul(prestigeMultiplier())+(prestigeReady()?'\n지금 승급하면 벨트 +'+prestigeGain()+' → ×'+fmtMul(1+.05*((rpg.prestigePoints||0)+prestigeGain())):'')+'\n챕터·골드·기본 성장 초기화 · 장비·스킬·전직 유지',120);
 actionButton(a,!prestigeReady()?stageLabel(prestigeOpenAt)+' 도달 필요':Date.now()-prestigeConfirm<4000?'한 번 더 누르면 승급':'승급하기',doPrestige,!prestigeReady()).id='prestigeEntry';
 a=contentCard('허수아비 훈련장','최고 초당 피해 '+dmgFmt(rpg.dummyBest||0),96,'cardDummy',{
  conditions:[['입장 비용','무료'],['측정 시간','30초']],
  reward:'훈련 결과  스킬별 피해 비중 · 보상 없음'
 });
 actionButton(a,'훈련 시작',()=>startEncounter('dummy')).id='dummyEntry';
 a=contentCard('스킬 조각 교환','이계 인장 '+rpg.tokens+' / 20개 · 한계 돌파와 이계 침입자 처치로 획득',0,'uiSkills');
 actionButton(a,'인장 20개 → 무작위 스킬 조각 10개',()=>{
  if(rpg.tokens<20)return;
  rpg.tokens-=20;
  const message=rewardShards(10);
  save();
  showResult('스킬 조각 교환',[message,'남은 이계 인장 '+rpg.tokens+'개']);
 },rpg.tokens<20);
 contentCard('일반 스테이지',stageLabel()+' · '+Math.min(20,s.wave)+' / 20웨이브\n골드 · 금속 조각 · 스킬 조각 · 스킨 조각',16,'uiContent');
 restorePosition();
}
function startEncounter(nextMode,paid=false,tier=1,practice=false){
 if(field||!Object.hasOwn(encounterSeconds,nextMode))return;
 const arena=isDungeonMode(nextMode);
 if(arena&&!canEnterTier(nextMode,tier))return;
 if((paid||practice)&&nextMode!=='raid'||paid&&practice)return;
 resetDaily();
 if(nextMode==='raid'&&!practice){
  if(paid){if(rpg.rubies<100||rpg.raidExtra>=extraRaidLimit())return;rpg.rubies-=100;rpg.raidExtra++}
  else{if(freeRaids()<=0)return;rpg.raidUsed++}
 }
 if(nextMode==='trial'){if(rpg.tickets<=0)return;if(rpg.tickets===ticketCapacity)rpg.ticketAt=Date.now();rpg.tickets--}
 // Only charged entries are eligible for a refund after an interrupted session.
 rpg.activeEncounter=practice?null:{mode:nextMode,paid:!!paid,at:Date.now()};save();
 trackEvent('content_start',{mode:nextMode,paid:!!paid,tier,practice});
 clearInvasion();
 field={chapter:s.stage,mobs,defeated,wait,hp,cd,hero:{...hero},camera:{...camera},dash,waveAge,formation,fx,hitQueue,basicCooldown};
 mode=nextMode;
 if(arena){
  canvas.classList.add('arenaFight');
  dungeonSelection[mode]=tier;
  Object.assign(field,{tier,practice,pack:0,multi:0,finisherDamage:0,bundle:dungeonRewards(mode,tier)});
  if(mode==='raid')field.focus=raidFocusId();
  else{
   field.farmStart=performance.now();
   const gap=farmResultAt?.tier===tier?(field.farmStart-farmResultAt.at)/1000:0;
   field.farmGap=gap>0&&gap<=30?gap:0;
   field.farmKey=farmKey();
  }
 }
 farmResultAt=null;
 if(mode==='trial'||arena){
  field.combatCarry={combo,comboTime,fever,feverReadyAt,awaken,counterGuardAt,waveGuardAt,comboSetAt,dodgeHealAt,strikeGuardAt,tempoAt,resonanceAt:cast.resonanceAt};
  combo=comboTime=fever=feverReadyAt=awaken=counterGuardAt=waveGuardAt=comboSetAt=dodgeHealAt=strikeGuardAt=tempoAt=0;
  cast.resonanceAt=undefined;
 }
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 mobs=[];fx=[];dash=null;hp=maxHp();cd=skillData.map(()=>0);hitQueue=[];wait=0;defeated=0;trialDamage=0;
 encounterRemaining=encounterSeconds[mode];dummyMeter={};basicCooldown=0;resetCombatStates();
 const roster=['수련생 진','도전자 린','인파이터 유','복서 태오','슬러거 미나','루키 준'];
 const pickCompanion=()=>roster.splice(Math.floor(Math.random()*roster.length),1)[0];
 companions=mode==='raid'?[
  {name:pickCompanion(),role:'수비',x:hero.x-42,y:hero.y-46,readyAt:time,blocks:0},
  {name:pickCompanion(),role:'공략',x:hero.x-42,y:hero.y+46,readyAt:time+2.5,openings:0,finishers:0}
 ]:[];
 paused=false;$('pause').textContent='일시정지';spawn();
 if(mode==='trial'||mode==='dummy'){mobs[0].hp=1e300;mobs[0].max=1e300}
 if(mode==='trial')Object.assign(mobs[0],{skin:null,ai:null,phase:0,style:0,hand:1});
 const gate=arena&&isBreakthrough(tier);
 const intro=mode==='raid'?(gate?'돌파전 · 후퇴 후 재돌진':'돌진 차단 후 강타'):(gate?'돌파전 · 마지막 무리에 정예 등장':'4무리 돌파');
 if(arena)announce((practice?'무료 연습 · ':mode==='raid'?'레이드 ':'재료 던전 ')+tier+'단계 · '+intro);
 else announce(mode==='trial'?'한계 돌파 시작 · 표준 스파링 30초':'허수아비 훈련 · 30초 동안 배치를 시험합니다');
}
function encounterFailureLines(){
 const reason=hp<=0?'다운':encounterRemaining<=0?'시간 초과':'도전 포기';
 let progress;
 if(mode==='raid'){
  const boss=mobs.find(m=>m.type==='boss');
  const remaining=boss?Math.ceil(clamp(boss.hp/boss.max,0,1)*100):0;
  progress='남은 보스 체력 '+remaining+'%';
 }else{
  progress='처치 '+defeated+' / '+waveSize()+' · '+Math.max(0,waveSize()-defeated)+'마리 남음';
 }
 const lines=[reason+' · '+progress];
 if(reason==='다운')lines.push('훈련에서 체력을 높이거나 가드 스킬을 편성하세요.');
 if(reason==='시간 초과')lines.push(mode==='raid'?'동료가 빈틈을 만들 때 강타로 추가 피해를 주세요.':'휩쓸기 스킬로 여러 적을 동시에 공격하세요.');
 return lines;
}
function settleDungeon(won,rewards){
 const {tier,practice,bundle,multi,finisherDamage}=field;
 const records=rpg.dungeonBests[mode],best=records[tier-1];
 const seconds=Math.max(.01,Math.round((encounterSeconds[mode]-Math.max(0,encounterRemaining))*100)/100);
 const rows=[],[failure='',advice='']=won?[]:encounterFailureLines();
 let quota='',nextReward='',tip=advice,bonus='',unlocked='',skipped='';
 const first=won&&!practice&&!!(bundle.firstStones||bundle.metalGain);
 if(mode==='dungeon')recordFarm(tier,won,seconds);
 if(won&&!practice){
  const previous=dungeonHighest(mode);
  records[tier-1]=Math.min(best??Infinity,seconds);
  rpg.dungeonLast[mode]=tier;
  if(first){
   rpg.dungeonFirsts[mode]=tier/dungeonBlockSize;
   skipped=skippedTiers(previous,tier);
   if(tier<records.length)unlocked=' · '+(tier+1)+'단계 해금';
   if(bundle.metalGain)bonus='모든 단계 기본 금속 누적 +'+bundle.boost+'% · 이번 보상부터 적용';
  }
  questEvent(mode);
  if(bundle.stones){
   const stones=dungeonStones(bundle);
   rpg.forgeStones+=stones;
   if(mode==='dungeon')rpg.dungeonClaims[chapterNo(field.chapter)-1]++;
   rows.push(['제련석',stones,bundle.firstStones?stoneBreakdown(bundle):'']);
  }
  if(bundle.metal){s.material+=bundle.metal;rows.push(['금속 조각',bundle.metal])}
  if(bundle.rubies){rpg.rubies+=bundle.rubies;rows.push(['루비',bundle.rubies])}
  const fixed=field.focus!=null?bundle.focusCount:0;
  if(fixed){
   rpg.shards[field.focus]+=fixed;
   rows.push(['지정 · '+skillData[field.focus].name+' 조각',fixed]);
  }
  const random=bundle.shards-fixed;
  rows.push([(mode==='raid'?'무작위 · ':'')+grantSkillShards(random),random]);
  if(mode==='dungeon')quota=dungeonForgeQuotaText();
  const increase=nextRewardText(mode,tier);
  nextReward=increase?(tier>previous?'다음 도전  ':'다음 보상  ')+increase:'최고 단계 달성';
 }
 const blocks=companions[0]?.blocks??0,openings=companions[1]?.openings??0,finishers=companions[1]?.finishers??0;
 if(mode==='raid'&&!finishers&&!tip){
  if(!openings&&won)tip='빈틈이 열리기 전에 보스를 처치했어요.';
  else if(!hasHeavySkill())tip='어퍼컷을 편성하면 빈틈에 피니시를 쓸 수 있어요.';
  else if(openings)tip='빈틈이 열린 동안 강타가 적중하지 않았어요.';
 }
 // Keep a plain-text description for queued results and the sleep log.
 if(failure)rewards.push(failure);
 if(practice)rewards.push('무료 연습 · 보상 없음');
 if(bonus)rewards.push(bonus);
 for(const [name,value] of rows)rewards.push(name+' +'+value);
 if(quota)rewards.push(quota);
 if(mode==='raid')rewards.push('돌진 차단 '+blocks+'회','빈틈 유도 '+openings+'회','내 피니시 '+finishers+'회');
 return {kind:mode,tier,practice,won,seconds,best,multi,blocks,openings,finishers,finisherDamage,failure,tip,rows,quota,nextReward,first,bonus,unlocked,skipped};
}
function dungeonAction({kind,tier,practice,won}){
 if(!won)return {label:'스킬 편성',open:()=>openEncounterSkills(kind)};
 if(practice)return {label:'레이드 입장 화면',open:()=>openDungeonTier(kind,tier)};
 if(tier===dungeonTiers[kind].length)return {label:'단계 선택',open:()=>openDungeonTier(kind,tier)};
 // A new gate should be visible before the player commits to the next fight.
 const gate=breakthroughTarget(kind);
 if(tier===dungeonHighest(kind)&&gate){
  if(gate===tier+1)return {label:gate+'단계 돌파전 보기',open:()=>openDungeonTier(kind,gate)};
  return {label:(tier+1)+'단계 또는 '+gate+'단계 돌파전 선택',open:()=>{
   openDungeonTier(kind,tier);
   showDungeonPage('choose','dungeonQuickNext');
  }};
 }
 // Raids always go through the entry screen so the player can choose how to enter.
 return kind==='raid'?{label:'다음 단계 보기',open:()=>openDungeonTier(kind,tier+1)}:
  {label:'다음 단계 도전',open:()=>startEncounter(kind,false,tier+1)};
}
function finishEncounter(won){
 if(!field)return;
 rpg.activeEncounter=null;
 const completedMode=mode,complete=!!won&&(mode!=='trial'||encounterRemaining<=0),rewards=[],items=[];
 const report=isDungeonMode(mode)?settleDungeon(complete,rewards):null;
 if(report){
  canvas.classList.remove('arenaFight');
  clearTimeout(showEncounterNotice.timer);
  $('encounterNotice').classList.remove('visible');
 }
 const forgeReward=completedMode==='dungeon'&&complete&&field.bundle.stones>0;
 trackEvent('content_finish',{mode,won:complete,tier:field.tier,practice:field.practice});
 if(mode==='trial')recordTrial(complete,rewards);
 ({mobs,defeated,wait,hp,cd,hero,dash,waveAge,formation,fx,hitQueue,basicCooldown}=field);Object.assign(camera,field.camera);
 if(field.combatCarry){
  ({combo,comboTime,fever,feverReadyAt,awaken,counterGuardAt,waveGuardAt,comboSetAt,dodgeHealAt,strikeGuardAt,tempoAt}=field.combatCarry);
  cast.resonanceAt=field.combatCarry.resonanceAt;
 }
 field=null;mode='field';companions=[];resetCombatStates();save();
 if(completedMode==='dummy'){
  rpg.dummyBest=Math.max(rpg.dummyBest||0,trialDamage/30);
  rewards.push('총 피해 '+dmgFmt(trialDamage)+' · 초당 '+dmgFmt(trialDamage/30)+' · 예상 '+dmgFmt(estimatedDps()),'최고 초당 피해 '+dmgFmt(rpg.dummyBest),...meterLines(dummyMeter,6));
 }
 const title=completedMode==='raid'?'파티 레이드':completedMode==='trial'?'한계 돌파':completedMode==='dummy'?'허수아비 훈련':'재료 던전';
 const action=report?dungeonAction(report):null;
 const repeat=completedMode==='dungeon'&&complete&&!forgeReward?
  {label:report.tier+'단계 다시 도전',open:()=>startEncounter('dungeon',false,report.tier)}:
  completedMode==='raid'&&!complete?{label:report.tier+'단계 무료 연습',open:()=>startEncounter('raid',false,report.tier,true)}:null;
 showResult(title+(complete||completedMode==='dummy'?' 완료':' 종료'),rewards,items,{
  encounter:true,report,
  ended:!complete&&completedMode!=='dummy',next:forgeReward?{label:'대장간 열기',open:openForge}:action,
  advance:forgeReward&&!s.handTutorial?action:repeat
 });
}
const resultResourceIcons={'골드':'uiGold','루비':'uiRuby','금속 조각':'uiMetal','스킬 조각':'uiSkills','스킨 조각':'uiSkills','훈련 포인트':'uiBarbell','제련석':'uiForge'};
function returnResultLines(summary){
 return [summary.duration+' · '+summary.location,summary.status,...summary.rows.map(([name,amount])=>name+' +'+fmt(amount))].filter(Boolean);
}
function appendResultRewards(target,title,rows){
 if(!rows.length)return;
 const group=Object.assign(document.createElement('span'),{className:'resultRewardGroup'});
 group.append(Object.assign(document.createElement('strong'),{className:'resultGroupTitle',textContent:title}),'\n');
 for(const [name,amount,breakdown] of rows){
  const row=Object.assign(document.createElement('span'),{className:'resultRewardRow'});
  const label=Object.assign(document.createElement('span'),{className:'resultRewardLabel'});
  const icon=assets[resultResourceIcons[name]??(name.endsWith(' 조각')?'uiSkills':null)];
  if(icon)label.append(Object.assign(document.createElement('img'),{src:icon,alt:''}));
  label.append(name);
  if(breakdown)label.append(dungeonNode('small','rewardSplit',breakdown));
  row.append(label,' ',Object.assign(document.createElement('b'),{textContent:'+'+fmt(amount)}));
  group.append(row,'\n');
 }
 target.append(group);
}
function renderReturnResult(target,summary){
 const time=Object.assign(document.createElement('strong'),{className:'resultDuration',textContent:summary.duration});
 const location=Object.assign(document.createElement('span'),{className:'resultLocation',textContent:summary.location});
 const heading=Object.assign(document.createElement('span'),{className:'resultReadout'});
 heading.append(time,'\n',location,'\n');
 if(summary.status)heading.append(Object.assign(document.createElement('span'),{className:'resultStatus',textContent:summary.status}),'\n');
 target.replaceChildren(heading);
 appendResultRewards(target,'획득 보상',summary.rows);
}
function showResult(title,rewards,items=[],options={}){
 const editing=(options.encounter||options.summary)&&[skillBook,trainingWindow,bag,forge,shop].some(dialog=>dialog.open);
 if(sleeping||(options.summary&&resultWindow.open)||editing){
  pendingResults.push({title,rewards,items,options});
  if(sleeping)announce(title+' · '+rewards.join(' · '));
  if(resultWindow.open){
   $('resultNext').hidden=true;
   $('resultAdvance').hidden=true;
   $('resultClose').textContent='다음 결과 보기';
  }
  return;
 }
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 $('resultBonus')?.remove();
 resultWindow.classList.toggle('resultEnded',!!options.ended);
 $('resultTitle').textContent=title;$('resultItems').replaceChildren();
 if(items.length)renderGearRewards($('resultItems'),items);
 const text=$('resultText');
 text.classList.toggle('resultReturn',!!options.summary);
 text.classList.toggle('dungeonResult',!!options.report);
 if(options.summary)renderReturnResult(text,options.summary);
 else{
  text.textContent=rewards.join('\n');
  if(options.report)renderDungeonResult(text,options.report);
 }
 const advance=$('resultAdvance');
 advance.hidden=!options.advance||pendingResults.length>0;
 advance.textContent=options.advance?.label||'';
 advance.onclick=advance.hidden?null:()=>{resultWindow.close();options.advance.open()};
 const next=$('resultNext'),action=options.next;
 next.hidden=!action||pendingResults.length>0;
 $('resultClose').textContent=pendingResults.length?'다음 결과 보기':'확인';
 next.textContent=action?.label||'';
 next.onclick=action?()=>{resultWindow.close();action.open()}:null;
 resultWindow.showModal();
 resultWindow.scrollTop=0;
 options.onShow?.();
}
function showPendingResult(){
 if(sleeping||document.querySelectorAll('dialog[open]').length)return;
 const pending=pendingResults.shift();
 if(!pending)return;
 const {title,rewards,items,options}=pending;
 showResult(title,rewards,items,options);
}
const arenaSprites={raid:'arenaRaid',dungeon:'arenaDungeon',trial:'arenaTrial',dummy:'arenaDummy'};
function drawArenaArt(){
 if(!field&&s.wave!==bossWave)return false;
 const id=field?arenaSprites[mode]:ringBoss().skin==='boss'?'arenaChampion':'arenaColossus';
 // Keep the ring fixed in world coordinates and leave a border for camera shake.
 const origin=field?.hero??hero;
 const x=origin.x-W*.48-20,y=origin.y-H*.56-20,width=W+40,height=H+40;
 if(!images[id])return false;
 ctx.drawImage(images[id],x,y,width,height);
 if(!field&&isChapterBoss()){
  ctx.save();ctx.fillStyle='hsla('+(chapterNo()*137%360)+',80%,50%,.09)';
  ctx.fillRect(x,y,width,height);ctx.restore();
 }
 return true;
}
function drawArena(){
 if(!field&&s.wave!==bossWave)return;
 if(drawArenaArt())return;
 const {x,y}=field?.hero??hero;
 ctx.fillStyle=mode==='raid'?'#302232':mode==='trial'||mode==='dummy'?'#222d37':'#342e27';ctx.fillRect(x-270,y-250,540,550);
 ctx.strokeStyle=mode==='raid'?'#a16c95':'#b89b6d';ctx.lineWidth=4;
 for(let i=0;i<3;i++)ctx.strokeRect(x-205-i*9,y-175-i*9,410+i*18,350+i*18);
 ctx.fillStyle='#d0b87a';ctx.globalAlpha=.13;ctx.font='900 48px system-ui';ctx.textAlign='center';ctx.fillText(mode==='raid'?'RAID':mode==='trial'?'LIMIT':mode==='dummy'?'DUMMY':'BOSS',x,y+90);ctx.globalAlpha=1;
}
function drawCompanions(){
 for(const companion of companions){
  const action=companion.action?.until>time?companion.action:null,n=Math.floor(time*9)%6;
  const {x,y}=companion;
  const guard=companion.role==='수비',color=guard?'#9be2ff':'#ffd87e';
  ctx.save();
  if((mobs[0]?.x??x)<x){ctx.translate(2*x,0);ctx.scale(-1,1)}
  if(!drawAtlas(guard?'raidGuard':'raidOpener',action?(guard?10:8):1+n%3,x,y,40)){
   ctx.filter='hue-rotate('+(guard?180:70)+'deg)';
   if(!drawAtlas('hero',action?4:1+n%3,x,y,37)&&images.hero)ctx.drawImage(images.hero,n*71,(action?3:1)*73,71,73,x-18,y-37,36,37);
  }
  ctx.restore();
  ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeStyle='#231930';ctx.fillStyle=color;
  const name=companion.role;
  ctx.strokeText(name,x,y-42);ctx.fillText(name,x,y-42);
 }
}
const sleepScreen=$('sleepScreen'),sleepSlider=$('sleepSlider'),wakeButton=$('wakeGame');
const sleepRewards={'골드':'sleepGold','금속 조각':'sleepMetal','훈련 포인트':'sleepTraining','스킬 조각':'sleepSkill','스킨 조각':'sleepSkin','제련석':'sleepStones'};
const sleepEncounters={raid:'파티 레이드',trial:'한계 돌파',dummy:'허수아비 훈련',dungeon:'재료 던전'};
const clockPart=n=>String(n).padStart(2,'0');
function sleepElapsedAt(now){return Math.max(0,Math.floor((now-sleepStart.at)/1000))}
function updateSleep(now){
 const elapsed=sleepElapsedAt(now),clock=new Date();
 const kills=sessionKills-sleepStart.kills;
 $('sleepStage').textContent=field?sleepEncounters[mode]+(field.tier?' '+field.tier+'단계'+(field.practice?' · 연습':''):''):stageLabel()+' · '+(s.wave===bossWave?'보스 도전':s.wave+' / '+ordinaryWaves+' 웨이브');
 $('sleepStatus').textContent=paused?'전투 일시정지':field?'남은 시간 '+Math.ceil(encounterRemaining)+'초':'자동 사냥 진행 중';
 $('sleepClock').textContent=[clock.getHours(),clock.getMinutes()].map(clockPart).join(':');
 $('sleepElapsed').textContent=[Math.floor(elapsed/3600),Math.floor(elapsed/60)%60,elapsed%60].map(clockPart).join(':');
 $('sleepKills').textContent=fmt(kills);
 $('sleepRate').textContent=fmt(elapsed?kills*60/elapsed:0);
 for(const [name,gain] of sleepGains())$(sleepRewards[name]).textContent=fmt(gain);
}
function sleepBalances(){
 return {
  '골드':Math.floor(s.gold),'금속 조각':s.material,'훈련 포인트':Math.floor(rpg.training),
  '스킬 조각':rpg.shards.reduce((sum,count)=>sum+count,0),'스킨 조각':rpg.skinShards,'제련석':rpg.forgeStones
 };
}
function sleepGains(){
 const balances=sleepBalances();balances['골드']+=sleepStart.goldSpent;
 return Object.entries(balances).map(([name,value])=>[name,Math.max(0,value-sleepStart.balances[name])]);
}
function enterSleep(now=performance.now()){
 farmResultAt=null;
 if(mode==='dungeon')field.farmKey=null;
 if(sleeping)return;
 closeBossEntrance();
 closeChapterClear();
 skillSynergyNotices.clear();
 sleepStart={balances:sleepBalances(),kills:sessionKills,at:now,goldSpent:0};
 sleeping=true;lastSleepPaint=now;updateSleep(now);sleepScreen.showModal();wakeButton.focus();
}
function noteSleepActivity(now=performance.now()){lastSleepInput=now}
function checkIdleSleep(now){
 if(sleeping)return;
 if(document.hidden||paused||document.querySelector('dialog[open]')){noteSleepActivity(now);return}
 if(now-lastSleepInput>=sleepIdleMs)enterSleep(now);
}
for(const event of ['pointerdown','pointermove','pointerup','wheel','keydown','click']){
 addEventListener(event,()=>noteSleepActivity(),{capture:true,passive:true});
}
function showRecentLog(origin){
 preparePanel('최근 전투와 획득 기록',rpg.log.join('\n')||'사냥 중 고블린과 이계 침입자를 만날 수 있습니다.');
 panelButton(origin==='record'?'전투 기록으로':'게임 메뉴로',()=>openHud(origin)).focus();
}
function renderSettings(){
 preparePanel('게임 메뉴','전투 화면에서 '+sleepIdleMs/1000+'초 동안 입력이 없으면 절전 모드로 전환합니다. 자동 사냥과 훈련은 계속됩니다.');
 panelButton('절전모드 켜기',()=>{panel.close();enterSleep()}).classList.add('uiPrimary');
 panelButton('퀘스트 · 진행과 보상',()=>{panel.close();openQuests()});
 const soundLabel=()=>rpg.sound?'효과음 끄기':'효과음 켜기';
 const sound=panelButton(soundLabel(),()=>{rpg.sound=!rpg.sound;save();sound.textContent=soundLabel()});
 panelButton('전투 기록',()=>openHud('record'));
 panelButton('보유 재화와 장비',()=>openHud('loot'));
 panelButton('최근 전투와 획득 기록',()=>showRecentLog('menu'));
 panelButton('확률 정보',()=>{panel.close();showOdds()});
 if(!panel.open)panel.showModal();
}
function resetSleepDrag(){
 sleepDrag=null;sleepSlider.style.removeProperty('--wake-distance');
}
function exitSleep(){
 if(!sleeping)return;
 const now=performance.now(),kills=sessionKills-sleepStart.kills;
 const summary={
  duration:returnDuration(sleepElapsedAt(now)),
  location:stageLabel()+' · '+(field?sleepEncounters[mode]:'자동 사냥 계속'),
  status:kills>0?'처치 '+fmt(kills):'',
  rows:sleepGains().filter(([,gain])=>gain>0)
 };
 sleeping=false;sleepStart=null;resetSleepDrag();sleepScreen.close();last=now;noteSleepActivity(last);
 pendingResults.push({title:'절전모드 복귀',rewards:returnResultLines(summary),items:[],options:{summary}});
 showPendingResult();
}
wakeButton.onpointerdown=event=>{
 if(!sleeping||sleepDrag||event.button!==0||!event.isPrimary)return;
 const limit=sleepSlider.clientWidth-wakeButton.offsetWidth-8;
 if(limit<=0)return;
 wakeButton.setPointerCapture(event.pointerId);
 sleepDrag={pointer:event.pointerId,start:event.clientX,limit};
};
wakeButton.onpointermove=event=>{
 if(sleepDrag?.pointer!==event.pointerId)return;
 const offset=clamp(event.clientX-sleepDrag.start,0,sleepDrag.limit);
 sleepSlider.style.setProperty('--wake-distance',offset+'px');
};
wakeButton.onpointerup=event=>{
 if(sleepDrag?.pointer!==event.pointerId)return;
 const completed=event.clientX-sleepDrag.start>=sleepDrag.limit*.9;
 resetSleepDrag();if(completed)exitSleep();
};
wakeButton.onpointercancel=wakeButton.onlostpointercapture=event=>{
 if(sleepDrag?.pointer===event.pointerId)resetSleepDrag();
};
wakeButton.onkeydown=event=>{
 if(event.key!=='Enter'&&event.key!==' ')return;
 event.preventDefault();exitSleep();
};
// Assistive activation can produce a click without a pointer count.
wakeButton.onclick=event=>{if(event.detail===0)exitSleep()};
sleepScreen.addEventListener('cancel',event=>event.preventDefault());
$('sleepButton').onclick=()=>enterSleep();
$('contentDismiss').onclick=()=>contentWindow.close();
$('contentClose').onclick=()=>{
 if(contentMode!=='dungeon'||field||dungeonPage==='main')return contentWindow.close();
 if(dungeonPage==='preview')return showDungeonPage('all','dungeonLevel'+dungeonPreview);
 showDungeonPage('main',dungeonPage==='details'?'dungeonDetails':'dungeonChoose');
};
$('resultClose').onclick=()=>resultWindow.close();
document.addEventListener('close',event=>{
 if(event.target===resultWindow&&!resultWindow.open)$('resultBonus')?.remove();
 if(pendingResults.length)showPendingResult();
},true);
// Offline time since the last save, granted once at start and again when a hidden tab comes back.
// A challenge interrupted by closing or refreshing the page gives its entry back once.
if(rpg.activeEncounter){
 const a=rpg.activeEncounter;rpg.activeEncounter=null;
 if(a.mode==='raid'){if(a.paid){rpg.rubies+=100;rpg.raidExtra=Math.max(0,rpg.raidExtra-1)}else rpg.raidUsed=Math.max(0,rpg.raidUsed-1)}
 if(a.mode==='trial')rpg.tickets=Math.min(ticketCapacity,rpg.tickets+1);
 save();if(a.mode==='raid'||a.mode==='trial')announce('중단된 도전의 입장 비용을 돌려드렸습니다');
}
trackEvent('session_start',{away:Math.round(initializeRpg.away),power:Math.round(combatPower()),gold:Math.round(s.gold)});
if(s.stage>1||s.wave>1||rpg.prestigeCount)grantOffline(initializeRpg.away);
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{
 noteSleepActivity();
 if(document.hidden){hiddenAt=Date.now();save();return}
 if(hiddenAt){resetDaily();const away=(Date.now()-hiddenAt)/1000;hiddenAt=0;last=performance.now();grantOffline(away)}
});
// Back button (browser and Android): close the top dialog first; leaving takes a second press within 2 seconds.
let backArmed=0;
history.pushState({boxer:1},'');
addEventListener('popstate',()=>{
 if(sleeping){history.pushState({boxer:1},'');return}
 const open=[...document.querySelectorAll('dialog[open]')].pop();
 if(open){open.close();history.pushState({boxer:1},'');return}
 if(Date.now()-backArmed<2000){save();history.back();return}
 backArmed=Date.now();announce('한 번 더 누르면 게임을 나갑니다');history.pushState({boxer:1},'');
});
// Report script errors through the analytics seam, at most five per session.
let errorReports=0;
addEventListener('error',e=>{if(errorReports++<5)trackEvent('client_error',{message:String(e.message).slice(0,160),line:e.lineno||0})});
addEventListener('unhandledrejection',e=>{if(errorReports++<5)trackEvent('client_error',{message:String(e.reason).slice(0,160)})});
if(gearSettlement.stones||gearSettlement.count){
 announce('기존 보상 정산 완료'+(gearSettlement.stones?' · 제련석 +'+gearSettlement.stones:'')+(gearSettlement.count?' · 장비 '+gearSettlement.count+'개':''));
}
resetDaily();save();
/* qa-hook-start: removed from release builds by work/build.mjs; kept with `node work/build.mjs --dev` */
// QA hook, only with ?qa in the URL: lets browser tests inspect links and combat states.
if(/[?&]qa\b/.test(location.search))window.boxerQA={
 save:()=>s,rpg:()=>rpg,skillData,link,skillLinks,partners,totals:()=>({damage:sessionDamage,kills:sessionKills}),hero:()=>hero,castNow:id=>{const target=pickTarget(id);if(target)cast(id,target);return !!target},hit:raw=>takeHit(raw),idOf:key=>skillData.findIndex(skill=>skill.key===key),equipped,linkCount,templateDeck,
 mobs:()=>mobs,cooldowns:()=>cd,queue:()=>hitQueue.length,
 states:()=>({shieldTime,shieldCut,chinCut,evadeTime,regenTime,regenRate,momentum,momentumPer,flurryHits,counterBonus,punchHasteTime,hp,max:maxHp(),rollCharge,waveCharge,champTime,roundFresh,awaken,jabBoost:{...jabBoost}}),
 setHp:v=>{hp=v},reset:()=>resetCombatStates(),ready:()=>readyTime,waveCleared:()=>onWaveCleared(),text:id=>skillText(id),icon:id=>skillIcon(id),
 setDeck:deck=>{s.skillSets[s.skillSet]=validDeck(deck);renderBook()},
 trialDamage:()=>trialDamage,start:kind=>startEncounter(kind),finish:won=>finishEncounter(won),
 dps:set=>estimatedDps(set),power:()=>combatPower(),prestige:()=>doPrestige(),offline:sec=>offlineReward(sec),grant:sec=>grantOffline(sec),bossPower:()=>bossPower(),challenge:()=>challengeBoss(),attack:()=>heroAttack(),fmt,
 simulate:seconds=>{paused=true;for(let i=0;i<Math.round(seconds*20);i++)step(.05)}
};
/* qa-hook-end */
