// KHO CỤM TỪ – lấy từ file lịch học của Koe, cột H, các dòng có status Done (8 topic, 66 cụm) + 2 khung câu dùng cho mọi topic.
// Thêm topic mới: chép thêm một khối bên dưới, rồi gắn mã topic vào một câu hỏi "own" trong content.js.
// Mỗi dòng: [mã, cụm, nghĩa, cách nói máy chấp nhận, khung câu, câu mẫu, dịch câu mẫu]
// Cách nói: các từ cách nhau bằng dấu cách, | là "hoặc", / là một cách nói khác, ~ là chỗ chen được tối đa 2 từ bất kỳ. @ = my, your, our...
export const TOPICS = {
  frame: { vi: 'Khung câu cho mọi topic', color: '#ffd45c', list: [
    ['like', 'What I like the most about … is …', 'Điều mình thích nhất ở … là …', 'what i|we like|love|liked|loved the most about / what i|we like|love|liked|loved most about / thing i like|love the most about / thing i like|love most about / what i like|love the best about / what i like|love about', 'What I like the most about ___ is ___', 'What I like the most about rainy days is the sound of the rain.', 'Điều mình thích nhất ở ngày mưa là tiếng mưa.'],
    ['way', '… is a perfect way to …', '… là cách tuyệt vời để …', 'a|the|an perfect|great|best|good|wonderful|nice way|weigh|weight|ways to|two|too|for / perfect way to|two|for', 'So for me, ___ing is a perfect way to ___', 'So for me, cooking is a perfect way to relax.', 'Với mình, nấu ăn là cách tuyệt vời để thư giãn.'],
  ] },
  self: { vi: 'Self-introduction', color: '#c0da9c', list: [
    ['introvert', 'be an introvert', 'là người hướng nội', 'introvert|introverted|introverts', "I'm an introvert, so I ___", "To be honest, I'm an introvert, so I like spending time alone.", 'Thật lòng mà nói, tôi là người hướng nội nên tôi thích dành thời gian một mình.'],
    ['into', 'be really into', 'rất mê', 'really|so|very|also into / am|m|is|s|are|re|was|were into / really in to', "I'm really into ___", "I'm really into cooking, but I'm not good at it.", 'Tôi rất mê nấu ăn nhưng tôi không giỏi việc đó.'],
    ['good', 'be good at', 'giỏi về', 'good|great|bad|better|best|terrible at / good in', "I'm good at ___", "I'm good at cooking noodles, but only noodles.", 'Tôi giỏi nấu mì, nhưng chỉ mì thôi.'],
    ['usedto', 'used to', 'đã từng', 'used|use to|two|too', 'I used to ___', 'I used to be very shy when I was a student.', 'Hồi còn đi học tôi từng rất nhút nhát.'],
    ['honest', 'to be honest', 'thật lòng mà nói', 'to|two be honest|honestly / be honest', 'To be honest, ___', "To be honest, I talk to my plants.", 'Thật lòng mà nói, tôi có nói chuyện với cây.'],
    ['surprise', 'surprise people', 'khiến mọi người bất ngờ', 'surprise|surprised|surprises|surprising people|everyone|everybody|them|friends|you / people|friends are|were ~ surprised', 'I surprise people because ___', 'I surprise people because I look quiet, but I talk a lot with my friends.', 'Tôi khiến mọi người bất ngờ vì trông tôi trầm tính nhưng lại nói rất nhiều với bạn bè.'],
    ['alone', 'spend time alone', 'dành thời gian một mình', 'time alone / alone time', 'I like spending time alone because ___', 'I like spending time alone with a good book.', 'Tôi thích dành thời gian một mình với một cuốn sách hay.'],
    ['talent', 'have a hidden talent', 'có một tài lẻ', 'hidden|heading|hiding talent|talents|talented', '___ is my hidden talent', 'Singing is my hidden talent.', 'Ca hát là tài lẻ của tôi.'],
  ] },
  house: { vi: 'House', color: '#ffd9a8', list: [
    ['spot', 'my favorite spot', 'góc yêu thích của tôi', 'favorite|favourite spot|spots|corner', 'My favorite spot is ___', 'My favorite spot at home is the small corner by the window.', 'Góc yêu thích của tôi ở nhà là góc nhỏ cạnh cửa sổ.'],
    ['curl', 'curl up on the sofa', 'cuộn mình trên ghế sofa', 'curl|curled|curling|curls up', 'I curl up on the sofa and ___', 'I usually curl up on the sofa and read a book.', 'Tôi thường cuộn mình trên ghế sofa và đọc sách.'],
    ['cozy', 'cozy and quiet', 'ấm cúng và yên tĩnh', 'cozy|cosy|crazy and quiet|quite', "It's cozy and quiet, so ___", "It's cozy and quiet, so I can unwind after work.", 'Nơi đó ấm cúng và yên tĩnh nên tôi có thể thư giãn sau giờ làm.'],
    ['unwind', 'unwind after work', 'thư giãn sau giờ làm', 'unwind|unwinding|unwound|unwinds', 'I ___ to unwind after work', 'I take a long bath to unwind after work.', 'Tôi ngâm mình thật lâu để thư giãn sau giờ làm.'],
    ['mosttime', 'spend most of my time', 'dành phần lớn thời gian', 'most of @ time', 'I spend most of my time ___', 'I spend most of my time in the living room.', 'Tôi dành phần lớn thời gian ở phòng khách.'],
    ['readwin', 'read by the window', 'đọc sách bên cửa sổ', 'read|reading|reads|red by|near|beside|next the|my|to window / read|reading a|my book|books by|near the|my window / reading|read next to the window', 'I love to read by the window ___', 'I love to read by the window on Sunday mornings.', 'Tôi thích đọc sách bên cửa sổ vào sáng Chủ nhật.'],
    ['light', 'let natural light in', 'đón ánh sáng tự nhiên', 'natural|nature light|lights|lighting', 'I ___ to let natural light in', 'I always open the curtains to let natural light in.', 'Tôi luôn kéo rèm để đón ánh sáng tự nhiên.'],
    ['athome', 'feel at home', 'thấy thoải mái như ở nhà', 'feel|feels|felt|feeling ~ at home', 'I really feel at home when ___', 'Whenever I sit there, I really feel at home.', 'Mỗi khi ngồi ở đó, tôi thực sự cảm thấy thoải mái như ở nhà.'],
  ] },
  park: { vi: 'Park, Neighborhood', color: '#a9d6a0', list: [
    ['break', 'need a break', 'cần nghỉ ngơi', 'need|needs|needed|take|took|taking|have a ~ break|brake|rest', 'When I need a break, I ___', 'When I need a break, I go to the park near my house.', 'Khi cần nghỉ ngơi, tôi đến công viên gần nhà.'],
    ['head', 'clear my head', 'làm đầu óc thông thoáng', 'clear|clears|cleared|clearing @ head|mind|hat|heads', '___ helps me clear my head', 'I walk around the lake to clear my head.', 'Tôi đi quanh hồ để đầu óc thông thoáng.'],
    ['stroll', 'take a stroll', 'đi dạo', 'stroll|strolls|strolling / a|evening|short troll|straw', 'I take a stroll ___', 'I take a stroll around the lake after dinner.', 'Tôi đi dạo quanh hồ sau bữa tối.'],
    ['walkdist', 'within walking distance', 'trong khoảng cách đi bộ', 'walking|working|walk distance|distances', "It's within walking distance, so ___", "It's within walking distance, so I can go there anytime.", 'Nó ở trong khoảng cách đi bộ nên tôi có thể đến bất cứ lúc nào.'],
    ['air', 'get some fresh air', 'hít thở không khí trong lành', 'fresh|flash air|hair|airs', 'I ___ to get some fresh air', 'I like to sit outside and get some fresh air.', 'Tôi thích ngồi ngoài trời và hít thở không khí trong lành.'],
    ['noise', 'away from the noise', 'tránh xa ồn ào', 'away|far from ~ noise|noises|noisy', "It's far away from the noise of ___", "It's far away from the noise of the city.", 'Nơi đó tránh xa sự ồn ào của thành phố.'],
    ['battery', 'recharge my batteries', 'nạp lại năng lượng', 'recharge|recharged|recharging|recharges|charge|charged|charging @ battery|batteries', '___ to recharge my batteries', "After 30 minutes there, I feel like I've recharged my batteries.", 'Sau 30 phút ở đó, tôi cảm thấy như mình đã nạp lại năng lượng.'],
    ['bench', 'sit on a bench', 'ngồi trên ghế đá', 'bench|benches', 'I sit on a bench and ___', 'I like to sit on a bench and watch people.', 'Tôi thích ngồi trên ghế đá và ngắm mọi người.'],
  ] },
  movie: { vi: 'Movie', color: '#d9b8ef', list: [
    ['fan', 'be a huge fan of', 'là fan cuồng của', 'huge|big|great|biggest fan|fans / huge|big|great fun|found of / a fan of', "I'm a huge fan of ___", 'I’m a huge fan of animated movies.', 'Tôi là fan cuồng của phim hoạt hình.'],
    ['quote', 'quote the lines', 'thuộc lời thoại', 'quote|quoted|quotes|quoting ~ line|lines', 'I can quote the lines from ___', 'I can quote the lines from that old movie.', 'Tôi thuộc nhiều lời thoại trong bộ phim cũ đó.'],
    ['story', 'have a great storyline', 'có cốt truyện hay', 'storyline|storylines / story line|lines / great|good|amazing|beautiful story', 'It has a great storyline and ___', 'It has a great storyline and amazing acting.', 'Phim có cốt truyện rất hay và diễn xuất rất tuyệt.'],
    ['edge', 'be on the edge of my seat', 'hồi hộp nín thở', 'edge|age of @ seat|sit|set|seats', 'I was on the edge of my seat ___', 'I was on the edge of my seat from start to finish.', 'Tôi đã hồi hộp nín thở từ đầu đến cuối.'],
    ['cry', 'cry my eyes out', 'khóc hết nước mắt', 'cry|cried|crying|cries|try|tried @ eyes|ice|eye out|off|all', 'I cried my eyes out ___', 'I cried my eyes out at the ending.', 'Tôi đã khóc hết nước mắt ở đoạn kết.'],
    ['relate', 'relate to', 'đồng cảm với', 'relate|related|relates|relating to|two', 'I can relate to ___ because ___', 'I can relate to the main character because I love my family so much.', 'Tôi đồng cảm với nhân vật chính vì tôi cũng rất yêu gia đình.'],
    ['cheer', 'cheer me up', 'làm tôi vui lên', 'cheer|cheers|cheered|cheering|chair|chairs me|you|us|her|him|myself|everyone|people up', '___ always cheers me up', 'Watching this movie always cheers me up after a stressful day.', 'Xem phim này luôn làm tôi vui lên sau một ngày căng thẳng.'],
    ['recommend', 'highly recommend', 'rất khuyến khích', 'recommend|recommended|recommends|recommending', 'I highly recommend ___ to ___', 'I highly recommend it to anyone who wants a warm movie.', 'Tôi rất khuyến khích phim này cho bất kỳ ai muốn xem một bộ phim ấm áp.'],
    ['twist', 'plot twist', 'cú ngoặt bất ngờ', 'plot|plots twist|twists|twisted', 'The plot twist ___', 'The plot twist at the end totally surprised me.', 'Cú ngoặt bất ngờ ở cuối phim khiến tôi hoàn toàn ngạc nhiên.'],
    ['pass', 'pass the time', 'giết thời gian', 'pass|passed|passing|past|passes the|my|some time', 'I ___ to pass the time', 'I often watch it to pass the time on long trips.', 'Tôi hay xem phim này để giết thời gian trong những chuyến đi dài.'],
  ] },
  food: { vi: 'Food', color: '#ffb59a', list: [
    ['eatout', 'eat out with friends', 'đi ăn ngoài với bạn bè', 'eat|ate|eating|eats|eaten out|outside', 'On weekends, I eat out with ___', 'On Saturdays, I eat out with friends near my office.', 'Vào thứ Bảy, tôi đi ăn ngoài với bạn bè gần chỗ làm.'],
    ['gather', 'gather around the table', 'quây quần bên bàn ăn', 'gather|gathered|gathering|together around|round|at ~ table', 'We gather around the table ___', 'On Sundays, we gather around the table for lunch.', 'Vào Chủ nhật, cả nhà tôi quây quần bên bàn ăn cho bữa trưa.'],
    ['smell', 'the smell of fresh cooking', 'mùi thức ăn mới nấu', 'the|this|that|your smell|smells|smile of|from', 'The smell of ___ makes me ___', 'The smell of fresh cooking always makes me hungry.', 'Mùi thức ăn mới nấu luôn làm tôi thấy đói.'],
    ['catchup', 'catch up with family', 'hỏi thăm, trò chuyện', 'catch|caught|catching|catches|ketchup up', 'I catch up with ___', 'We catch up with family while we eat.', 'Chúng tôi hỏi thăm, trò chuyện với gia đình trong lúc ăn.'],
    ['bigmeal', 'make a big meal', 'nấu một bữa thịnh soạn', 'big|huge|bigger|large meal|meals', '___ likes to make a big meal on ___', 'My mom likes to make a big meal on Sundays.', 'Mẹ tôi thích nấu một bữa thịnh soạn vào Chủ nhật.'],
    ['second', 'second helping', 'ăn thêm phần nữa', 'second|third|another helping|helpings|help', '___, so I ask for a second helping', "It's so tasty I ask for a second helping.", 'Món ăn rất ngon nên tôi xin ăn thêm một phần nữa.'],
    ['takeout', 'order takeout', 'đặt đồ mang về', 'takeout|takeouts|takeaway / take out|away / order|ordered|ordering|orders food|dinner|lunch online', "When I'm tired, I order takeout and ___", "When I'm tired, I order takeout and relax.", 'Khi mệt, tôi đặt đồ mang về và nghỉ ngơi.'],
    ['bestpart', 'the best part of my weekend', 'điều tuyệt nhất của cuối tuần', 'best|nicest part|parts of|is|about', '___ is the best part of my weekend', 'Eating together is the best part of my weekend.', 'Ăn cùng nhau là điều tuyệt nhất của cuối tuần.'],
  ] },
  shop: { vi: 'Shopping', color: '#a8d4ee', list: [
    ['easier', 'make my life easier', 'giúp cuộc sống dễ dàng hơn', 'life|lives|live|work|day|job|things ~ easier', '___ makes my life easier', 'Last year, I bought a robot vacuum, and it made my life easier.', 'Năm ngoái tôi mua một chiếc robot hút bụi và nó giúp cuộc sống của tôi dễ dàng hơn.'],
    ['penny', 'worth every penny', 'đáng đồng tiền', 'worth|work|words|worse every|all|the penny|pennies|money|cent / worth every', "It's worth every penny because ___", 'It was worth every penny.', 'Nó đáng từng đồng.'],
    ['online', 'buy it online', 'mua online', 'buy|bought|buying|buys|sell|sold|selling|order|ordered|ordering|shop|shopping ~ online', 'I decided to buy it online because ___', 'I decided to buy it online.', 'Tôi quyết định mua online.'],
    ['savetime', 'save me a lot of time', 'tiết kiệm nhiều thời gian', 'save|saves|saved|saving|safe ~ ~ time', 'It saves me a lot of time ___', 'It saves me a lot of time on weekends.', 'Nó tiết kiệm cho tôi rất nhiều thời gian vào cuối tuần.'],
    ['everyday', 'use it every day', 'dùng hằng ngày', 'use|used|using|uses ~ every day / use|used|using|uses ~ everyday', 'I use it every day to ___', 'Now I use it every day.', 'Giờ tôi dùng nó hằng ngày.'],
    ['hesitate', 'at first I hesitated', 'ban đầu tôi lưỡng lự', 'hesitated|hesitate|hesitating|hesitant', 'At first I hesitated because ___', 'At first I hesitated because it was quite expensive.', 'Ban đầu tôi lưỡng lự vì nó khá đắt.'],
    ['onsale', 'on sale', 'đang giảm giá', 'on|an sale|sales|sail', 'It was on sale, so ___', 'Luckily, it was on sale.', 'May là lúc đó nó đang giảm giá.'],
    ['regret', 'regret buying', 'hối hận vì đã mua', 'regret|regrets|regretted', "I don't regret buying ___", "I don't regret buying it at all.", 'Tôi không hề hối hận vì đã mua nó.'],
  ] },
  travel: { vi: 'Domestic Travel', color: '#9fd8cf', list: [
    ['planned', "didn't go as planned", 'không như dự định', 'go|goes|going|went|gone as|at|like ~ planned|plan|planed / go|goes|going|went according to plan', '___ didn’t go as planned', "Our trip to Sa Pa didn't go as planned.", 'Chuyến đi Sa Pa của chúng tôi không như dự định.'],
    ['traffic', 'get stuck in traffic', 'bị kẹt xe', 'stuck|stock|stack|struck in|on ~ traffic|jam', 'We got stuck in traffic ___', 'We got stuck in traffic for three hours.', 'Chúng tôi bị kẹt xe ba tiếng.'],
    ['missbus', 'miss the bus', 'lỡ chuyến xe', 'miss|missed|missing|misses ~ bus|train|flight|plane|boat', 'We missed the bus, so ___', 'Then we missed the bus to the hotel.', 'Sau đó chúng tôi lỡ chuyến xe về khách sạn.'],
    ['pouring', 'it started pouring', 'trời bắt đầu mưa như trút', 'pouring|poured / start|started|starts to pour / started boring', 'It started pouring when ___', 'When we arrived, it started pouring.', 'Khi chúng tôi đến nơi, trời bắt đầu mưa như trút.'],
    ['change', 'change our plans', 'thay đổi kế hoạch', 'change|changed|changing|changes ~ plan|plans|planes', 'We had to change our plans because ___', 'So we had to change our plans.', 'Vì vậy chúng tôi phải thay đổi kế hoạch.'],
    ['best', 'make the best of it', 'tận dụng tốt nhất tình huống', 'make|made|making|makes the|a best|most of|out|off', "Let's make the best of it and ___", 'We decided to make the best of it and stayed in a cozy café.', 'Chúng tôi quyết định tận dụng tốt nhất tình huống và ngồi trong một quán cà phê ấm cúng.'],
    ['turnout', 'turn out to be', 'hoá ra lại là', 'turn|turned|turns|turning out ~ to|great|fine|well|good|fun|okay', '___ turned out to be ___', 'It turned out to be a fun trip.', 'Hóa ra đó lại là một chuyến đi vui.'],
    ['laugh', 'laugh about it now', 'giờ nghĩ lại thấy buồn cười', 'laugh|laughed|laughing|laughs about|at', '___, but we laugh about it now', 'We laugh about it now.', 'Giờ nghĩ lại, chúng tôi thấy buồn cười.'],
  ] },
  tech: { vi: 'Technology', color: '#c5cdf2', list: [
    ['without', "can't live without", 'không thể sống thiếu', 'live|leave|lived|life|survive|do|living|leaving without', "I can't live without ___", "I can't live without my phone.", 'Tôi không thể sống thiếu điện thoại.'],
    ['checkphone', 'check my phone', 'kiểm tra điện thoại', 'check|checked|checking|checks ~ phone|phones|messages|email|emails|facebook', 'I check my phone ___', 'I check my phone as soon as I wake up.', 'Tôi kiểm tra điện thoại ngay khi thức dậy.'],
    ['touch', 'stay in touch with', 'giữ liên lạc với', 'stay|stayed|keep|kept|staying|keeping|be|get|stays in|on touch|torch', 'I ___ to stay in touch with ___', "Without it, I couldn't stay in touch with my family.", 'Không có điện thoại, tôi không thể giữ liên lạc với gia đình.'],
    ['rely', 'rely on my phone', 'phụ thuộc vào điện thoại', 'rely|relied|relies|relying ~ on', 'I rely on my phone to ___', 'I rely on my phone for almost everything.', 'Tôi phụ thuộc vào điện thoại cho hầu hết mọi việc.'],
    ['anxious', 'feel anxious', 'cảm thấy bồn chồn', 'anxious|anxiety', 'I feel anxious when ___', 'I would feel anxious if my battery ran out.', 'Tôi sẽ cảm thấy bồn chồn nếu điện thoại hết pin.'],
    ['payphone', 'pay by phone', 'thanh toán bằng điện thoại', 'pay|paid|paying|pays ~ by|with|on|using ~ phone|phones', 'I pay by phone ___', "I pay by phone almost everywhere, so I don't carry cash.", 'Tôi thanh toán bằng điện thoại gần như ở mọi nơi nên tôi không mang tiền mặt.'],
    ['detox', 'go on a digital detox', 'cai điện thoại', 'detox|detoxes|detoxing / digital detach|detect', 'I should go on a digital detox ___', 'Maybe I should go on a digital detox one day.', 'Có lẽ một ngày nào đó tôi nên cai điện thoại.'],
    ['killtime', 'kill time', 'giết thời gian', 'kill|killed|killing|kills ~ time', 'I ___ just to kill time', 'Sometimes I use my phone just to kill time.', 'Đôi khi tôi dùng điện thoại chỉ để giết thời gian.'],
  ] },
};
const AT = 'my|your|our|his|her|their|the|a|or';
export const PHRASES = {};
for (const t in TOPICS) TOPICS[t].ids = TOPICS[t].list.map(([id, en, vi, pat, f, sEn, sVi]) => {
  PHRASES[id] = { en, vi, t, f, s: { en: sEn, vi: sVi }, v: pat.split(' / ').map(x => x.trim().split(/\s+/).map(w => w === '@' ? AT.split('|') : w.split('|'))) }; return id; });
for (const p of ['cheer', 'penny', 'recommend', 'story']) PHRASES[p].neg = 1; // phủ định ngay trước cụm là trái ý
