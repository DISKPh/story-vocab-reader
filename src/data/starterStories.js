import { CORE_DICTIONARY } from './coreDictionary'
import { PRACTICAL_STORIES } from './practicalStories'
import { normalizeWord } from '../utils/tokenize'
import mulanCover from '../assets/mulan-cover.jpg'
import mulanSceneMessenger from '../assets/mulan-scene-messenger.jpg'
import mulanSceneArmor from '../assets/mulan-scene-armor.jpg'
import cityMissionCover from '../assets/city-mission-cover.jpg'
import citySceneDashboard from '../assets/city-scene-dashboard.jpg'
import cityScenePresentation from '../assets/city-scene-presentation.jpg'

export const STARTER_STORIES = [
  {
    id: 'chapter-1-mulan',
    chapterNumber: 1,
    title: "Mulan's Journey Begins",
    titleTh: 'จุดเริ่มต้นการเดินทางของมู่หลาน',
    categoryKey: 'story',
    category: 'Classic Story',
    categoryTh: 'นิทานคลาสสิก',
    level: 'A2–B1',
    readingMinutes: 4,
    coverImage: mulanCover,
    accentColor: '#B45309',
    description:
      'ติดตามเรื่องราวความกล้าหาญของมู่หลานในเช้าวันสำคัญที่เธอตัดสินใจออกเดินทางเพื่อปกป้องครอบครัว พร้อมฝึกคำศัพท์เล่าเรื่องที่ใช้บ่อย',
    keyVocab: [
      'village',
      'emperor',
      'order',
      'weak',
      'armor',
      'whispered',
      'promise',
      'dawn',
      'valley',
      'courage',
    ],
    sentences: [
      {
        id: 'm-1',
        en: 'Mulan lived in a quiet mountain village with her aging father and loving family.',
        th: 'มู่หลานอาศัยอยู่ในหมู่บ้านบนภูเขาอันเงียบสงบกับพ่อที่เริ่มชราและครอบครัวที่อบอุ่นของเธอ',
      },
      {
        id: 'm-2',
        en: 'One chilly autumn morning, a royal messenger arrived with an urgent order from the emperor.',
        th: 'ในเช้าฤดูใบไม้ร่วงที่หนาวเย็นวันหนึ่ง ผู้ส่งสารจากราชสำนักเดินทางมาถึงพร้อมคำสั่งเร่งด่วนจากองค์จักรพรรดิ',
        illustration: {
          image: mulanSceneMessenger,
          caption: 'ผู้ส่งสารจากราชสำนักนำราชโองการเร่งด่วนมาส่งถึงหน้าบ้านของมู่หลาน',
        },
      },
      {
        id: 'm-3',
        en: 'Every household had to send one brave soldier to defend the northern border.',
        th: 'ทุกครัวเรือนต้องส่งทหารผู้กล้าหาญหนึ่งคนออกไปปกป้องชายแดนทางเหนือ',
      },
      {
        id: 'm-4',
        en: 'Her father stood proudly, even though his old leg injury left him far too weak to fight.',
        th: 'พ่อของเธอยืนขึ้นอย่างภาคภูมิใจ แม้ว่าอาการบาดเจ็บเก่าที่ขาจะทำให้ท่านอ่อนแอเกินกว่าจะออกรบได้',
      },
      {
        id: 'm-5',
        en: 'That night, Mulan could not sleep while rain tapped softly against the wooden window.',
        th: 'คืนนั้น มู่หลานนอนไม่หลับในขณะที่สายฝนเคาะลงบนหน้าต่างไม้อย่างแผ่วเบา',
      },
      {
        id: 'm-6',
        en: 'She carefully folded her father’s heavy iron armor and packed a simple cloth bag.',
        th: 'เธอพับชุดเกราะเหล็กอันหนักอึ้งของพ่ออย่างระมัดระวังและจัดกระเป๋าผ้าใบเรียบง่าย',
        illustration: {
          image: mulanSceneArmor,
          caption: 'คืนฝนพรำที่มู่หลานบรรจงเตรียมชุดเกราะเหล็กของพ่อเพื่อออกเดินทางแทน',
        },
      },
      {
        id: 'm-7',
        en: 'Before leaving the house, she whispered a silent promise to return home safely.',
        th: 'ก่อนออกจากบ้าน เธอกระซิบคำสัญญาในใจว่าจะกลับมาบ้านอย่างปลอดภัย',
      },
      {
        id: 'm-8',
        en: 'At dawn, Mulan climbed onto the misty ridge and gazed across the peaceful valley below.',
        th: 'ยามรุ่งสาง มู่หลานเดินขึ้นสู่สันเขาที่มีหมอกปกคลุมและทอดสายตามองข้ามหุบเขาอันสงบสุขเบื้องล่าง',
      },
      {
        id: 'm-9',
        en: 'Pink petals drifted through the crisp wind as the golden sun rose behind the peaks.',
        th: 'กลีบดอกไม้สีชมพูลอยละล่องไปตามสายลมเย็นสดชื่น ขณะที่ดวงอาทิตย์สีทองค่อยๆ โผล่พ้นหลังยอดเขา',
      },
      {
        id: 'm-10',
        en: 'Taking a deep breath, she gripped her wooden staff and stepped forward with quiet courage.',
        th: 'เธอสูดลมหายใจเข้าลึกๆ จับไม้เท้าไม้ไว้แน่น และก้าวเดินไปข้างหน้าด้วยความกล้าหาญอันแน่วแน่',
      },
    ],
    dictionary: {
      mulan: { pos: 'คำนามเฉพาะ', th: 'มู่หลาน (ชื่อตัวละคร)' },
      lived: { pos: 'คำกริยา', th: 'อาศัยอยู่ (อดีตของ live)' },
      quiet: { pos: 'คำคุณศัพท์', th: 'เงียบสงบ, สุขุม' },
      mountain: { pos: 'คำนาม', th: 'ภูเขา' },
      village: { pos: 'คำนาม', th: 'หมู่บ้าน' },
      aging: { pos: 'คำคุณศัพท์', th: 'ที่เริ่มชรา, สูงวัย' },
      father: { pos: 'คำนาม', th: 'พ่อ, บิดา' },
      loving: { pos: 'คำคุณศัพท์', th: 'ที่เปี่ยมด้วยความรัก, อบอุ่น' },
      family: { pos: 'คำนาม', th: 'ครอบครัว' },
      chilly: { pos: 'คำคุณศัพท์', th: 'หนาวเย็น, เย็นยะเยือก' },
      autumn: { pos: 'คำนาม', th: 'ฤดูใบไม้ร่วง' },
      royal: { pos: 'คำคุณศัพท์', th: 'แห่งราชสำนัก, ของกษัตริย์' },
      messenger: { pos: 'คำนาม', th: 'ผู้ส่งสาร, คนส่งข่าว' },
      arrived: { pos: 'คำกริยา', th: 'มาถึง, เดินทางมาถึง' },
      urgent: { pos: 'คำคุณศัพท์', th: 'เร่งด่วน, ฉุกเฉิน' },
      order: { pos: 'คำนาม', th: 'คำสั่ง, พระบรมราชโองการ' },
      emperor: { pos: 'คำนาม', th: 'องค์จักรพรรดิ' },
      household: { pos: 'คำนาม', th: 'ครัวเรือน, ครอบครัว' },
      send: { pos: 'คำกริยา', th: 'ส่ง, ส่งตัวไป' },
      brave: { pos: 'คำคุณศัพท์', th: 'กล้าหาญ' },
      soldier: { pos: 'คำนาม', th: 'ทหาร, นักรบ' },
      defend: { pos: 'คำกริยา', th: 'ปกป้อง, ป้องกัน' },
      northern: { pos: 'คำคุณศัพท์', th: 'ทางตอนเหนือ' },
      border: { pos: 'คำนาม', th: 'ชายแดน, พรมแดน' },
      stood: { pos: 'คำกริยา', th: 'ยืนขึ้น (อดีตของ stand)' },
      proudly: { pos: 'คำวิเศษณ์', th: 'อย่างภาคภูมิใจ' },
      even: { pos: 'คำวิเศษณ์', th: 'แม้แต่, แม้กระทั่ง' },
      though: { pos: 'คำสันธาน', th: 'แม้ว่า, ถึงแม้ว่า' },
      leg: { pos: 'คำนาม', th: 'ขา' },
      injury: { pos: 'คำนาม', th: 'อาการบาดเจ็บ, บาดแผล' },
      left: { pos: 'คำกริยา', th: 'ทำให้เหลือสภาพ, ทิ้งไว้ (อดีตของ leave)' },
      far: { pos: 'คำวิเศษณ์', th: 'มาก, ไกล (ใช้เน้นระดับ)' },
      too: { pos: 'คำวิเศษณ์', th: 'เกินไป' },
      weak: { pos: 'คำคุณศัพท์', th: 'อ่อนแอ, ไม่แข็งแรง' },
      fight: { pos: 'คำกริยา', th: 'ต่อสู้, ออกรบ' },
      night: { pos: 'คำนาม', th: 'กลางคืน, ค่ำคืน' },
      sleep: { pos: 'คำกริยา', th: 'นอนหลับ' },
      rain: { pos: 'คำนาม', th: 'สายฝน, ฝน' },
      tapped: { pos: 'คำกริยา', th: 'เคาะเบาๆ, กระทบเบาๆ' },
      softly: { pos: 'คำวิเศษณ์', th: 'อย่างแผ่วเบา, อย่างนุ่มนวล' },
      against: { pos: 'คำบุพบท', th: 'กระทบกับ, พิงกับ' },
      wooden: { pos: 'คำคุณศัพท์', th: 'ที่ทำจากไม้' },
      window: { pos: 'คำนาม', th: 'หน้าต่าง' },
      folded: { pos: 'คำกริยา', th: 'พับ (อดีตของ fold)' },
      heavy: { pos: 'คำคุณศัพท์', th: 'หนัก, หนักอึ้ง' },
      iron: { pos: 'คำนาม', th: 'เหล็ก' },
      armor: { pos: 'คำนาม', th: 'ชุดเกราะ' },
      packed: { pos: 'คำกริยา', th: 'จัดเก็บ, แพ็กของ' },
      simple: { pos: 'คำคุณศัพท์', th: 'เรียบง่าย, ธรรมดา' },
      cloth: { pos: 'คำนาม', th: 'ผ้า' },
      bag: { pos: 'คำนาม', th: 'กระเป๋า, ถุงย่าม' },
      leaving: { pos: 'คำกริยา', th: 'ออกจาก, จากไป' },
      house: { pos: 'คำนาม', th: 'บ้าน' },
      whispered: { pos: 'คำกริยา', th: 'กระซิบ' },
      silent: { pos: 'คำคุณศัพท์', th: 'เงียบเชียบ, ในใจโดยไร้เสียง' },
      promise: { pos: 'คำนาม', th: 'คำสัญญา' },
      return: { pos: 'คำกริยา', th: 'กลับคืน, กลับมา' },
      home: { pos: 'คำนาม', th: 'บ้าน' },
      safely: { pos: 'คำวิเศษณ์', th: 'อย่างปลอดภัย' },
      dawn: { pos: 'คำนาม', th: 'รุ่งสาง, ยามเช้าตรู่' },
      climbed: { pos: 'คำกริยา', th: 'ปีนขึ้น, เดินขึ้น' },
      onto: { pos: 'คำบุพบท', th: 'ขึ้นไปบน' },
      misty: { pos: 'คำคุณศัพท์', th: 'ที่ปกคลุมด้วยหมอก' },
      ridge: { pos: 'คำนาม', th: 'สันเขา, แนวเขา' },
      gazed: { pos: 'คำกริยา', th: 'จ้องมอง, ทอดสายตามอง' },
      peaceful: { pos: 'คำคุณศัพท์', th: 'สงบสุข, ร่มเย็น' },
      valley: { pos: 'คำนาม', th: 'หุบเขา' },
      below: { pos: 'คำวิเศษณ์', th: 'เบื้องล่าง, ข้างล่าง' },
      pink: { pos: 'คำคุณศัพท์', th: 'สีชมพู' },
      petals: { pos: 'คำนาม', th: 'กลีบดอกไม้' },
      drifted: { pos: 'คำกริยา', th: 'ลอยละล่อง, พัดลอยไป' },
      crisp: { pos: 'คำคุณศัพท์', th: 'เย็นสดชื่น, โปร่งสบาย' },
      wind: { pos: 'คำนาม', th: 'สายลม, ลม' },
      golden: { pos: 'คำคุณศัพท์', th: 'สีทอง, อร่ามดั่งทอง' },
      sun: { pos: 'คำนาม', th: 'ดวงอาทิตย์' },
      rose: { pos: 'คำกริยา', th: 'โผล่ขึ้น, ขึ้นสู่ฟ้า (อดีตของ rise)' },
      peaks: { pos: 'คำนาม', th: 'ยอดเขา' },
      taking: { pos: 'คำกริยา', th: 'สูด (ลมหายใจ), รับเอา' },
      deep: { pos: 'คำคุณศัพท์', th: 'ลึก, ลึกซึ้ง' },
      breath: { pos: 'คำนาม', th: 'ลมหายใจ' },
      gripped: { pos: 'คำกริยา', th: 'จับไว้แน่น, กำแน่น' },
      staff: { pos: 'คำนาม', th: 'ไม้เท้า, พลองไม้' },
      stepped: { pos: 'คำกริยา', th: 'ก้าวเดิน' },
      forward: { pos: 'คำวิเศษณ์', th: 'ไปข้างหน้า' },
      courage: { pos: 'คำนาม', th: 'ความกล้าหาญ' },
    },
    quiz: [
      {
        id: 'mq-1',
        question: 'Why did the royal messenger come to Mulan’s village?',
        questionTh: 'เหตุใดผู้ส่งสารจากราชสำนักจึงมาที่หมู่บ้านของมู่หลาน?',
        options: [
          'To invite villagers to an autumn festival',
          'To deliver an urgent order for each household to send a soldier',
          'To trade silk and iron armor with the villagers',
          'To warn the village about a heavy storm',
        ],
        correctIndex: 1,
        explanationTh:
          'ผู้ส่งสารนำคำสั่งเร่งด่วนจากองค์จักรพรรดิมาแจ้งให้ทุกครัวเรือนส่งทหาร 1 คนไปปกป้องชายแดนทางเหนือ',
      },
      {
        id: 'mq-2',
        question: 'Why was Mulan’s father unable to fight easily?',
        questionTh: 'ทำไมพ่อของมู่หลานจึงไม่พร้อมที่จะออกรบ?',
        options: [
          'He lost his armor many years ago',
          'He was traveling across the valley',
          'An old leg injury left him too weak to fight',
          'He refused to follow the emperor’s order',
        ],
        correctIndex: 2,
        explanationTh:
          'ในประโยคที่ 4 ระบุว่าอาการบาดเจ็บเก่าที่ขา (old leg injury) ทำให้ท่านอ่อนแอเกินกว่าจะออกรบได้',
      },
      {
        id: 'mq-3',
        question: 'What did Mulan whisper before leaving the house?',
        questionTh: 'ก่อนออกจากบ้าน มู่หลานกระซิบสิ่งใด?',
        options: [
          'A goodbye message to the royal messenger',
          'A silent promise to return home safely',
          'A song about pink mountain petals',
          'Directions to the northern border',
        ],
        correctIndex: 1,
        explanationTh:
          'เธอกระซิบคำสัญญาในใจว่าจะกลับมาบ้านอย่างปลอดภัย (a silent promise to return home safely)',
      },
      {
        id: 'mq-4',
        question: 'What does the word "dawn" mean in this story?',
        questionTh: 'คำว่า "dawn" ในเรื่องนี้มีความหมายว่าอะไร?',
        options: [
          'ยามรุ่งสาง / เช้าตรู่',
          'กลางดึก / เที่ยงคืน',
          'พายุฝนฟ้าคะนอง',
          'สันเขาที่สูงชัน',
        ],
        correctIndex: 0,
        explanationTh:
          '"dawn" (คำนาม) แปลว่า ยามรุ่งสาง หรือเช้าตรู่ ซึ่งเป็นช่วงเวลาที่ดวงอาทิตย์สีทองกำลังขึ้นหลังยอดเขา',
      },
    ],
  },
  {
    id: 'chapter-2-city-mission',
    chapterNumber: 2,
    title: 'A New Mission in the City',
    titleTh: 'ภารกิจใหม่ใจกลางมหานคร',
    categoryKey: 'business',
    category: 'Business & Tech',
    categoryTh: 'ธุรกิจและการทำงาน',
    level: 'B1–B2',
    readingMinutes: 4,
    coverImage: cityMissionCover,
    accentColor: '#2563EB',
    description:
      'ฝึกคำศัพท์ภาษาอังกฤษสายทำงาน เทคโนโลยี และข้อสอบ TOEIC ผ่านเรื่องราวของนาราในเช้าวันเปิดตัวระบบใหม่ใจกลางเมือง',
    docMeta: {
      type: 'business',
      badge: 'WORKPLACE STORY • ธุรกิจและการทำงาน',
      subtitle: 'Tech Launch & Crisis Management • ภาษาอังกฤษในที่ทำงาน',
    },
    keyVocab: [
      'commuter',
      'downtown',
      'launch',
      'dashboard',
      'colleagues',
      'revised',
      'outage',
      'backup',
      'reliability',
      'milestone',
    ],
    sentences: [
      {
        id: 'c-1',
        en: 'Nara boarded the express commuter train toward the downtown headquarters early Monday morning.',
        th: 'นาราขึ้นรถไฟด่วนสำหรับผู้เดินทางไปทำงานมุ่งหน้าสู่สำนักงานใหญ่ใจกลางเมืองในเช้าวันจันทร์ตรู่',
      },
      {
        id: 'c-2',
        en: 'Her engineering team was preparing to launch a cloud analytics platform for international clients.',
        th: 'ทีมวิศวกรรมของเธอกำลังเตรียมเปิดตัวแพลตฟอร์มวิเคราะห์ข้อมูลบนคลาวด์สำหรับลูกค้าระดับนานาชาติ',
      },
      {
        id: 'c-3',
        en: 'On the sunlit terrace, she reviewed the final project timeline on her sleek tablet.',
        th: 'บนระเบียงที่แสงแดดส่องถึง เธอทบทวนกำหนดการขั้นสุดท้ายของโครงการบนแท็บเล็ตเครื่องบางของเธอ',
      },
      {
        id: 'c-4',
        en: 'Minutes later, an urgent alert appeared on the monitoring dashboard inside the glass conference room.',
        th: 'ไม่กี่นาทีต่อมา การแจ้งเตือนเร่งด่วนปรากฏขึ้นบนแดชบอร์ดตรวจสอบระบบภายในห้องประชุมกระจก',
        illustration: {
          image: citySceneDashboard,
          caption: 'ทีมวิศวกรร่วมกันตรวจสอบสัญญาณเตือนบนแดชบอร์ดในห้องประชุมกระจก',
        },
      },
      {
        id: 'c-5',
        en: 'A sudden network outage threatened to delay the regional product demonstration scheduled at noon.',
        th: 'เหตุเครือข่ายขัดข้องกะทันหันเสี่ยงที่จะทำให้การสาธิตสินค้าระดับภูมิภาคซึ่งกำหนดไว้ตอนเที่ยงต้องล่าช้า',
      },
      {
        id: 'c-6',
        en: 'Nara calmly gathered her colleagues and assigned clear troubleshooting tasks to each specialist.',
        th: 'นารารวบรวมเพื่อนร่วมงานอย่างใจเย็นและมอบหมายงานแก้ปัญหาอย่างชัดเจนให้ผู้เชี่ยวชาญแต่ละคน',
      },
      {
        id: 'c-7',
        en: 'They quickly switched traffic to a backup server and uploaded a revised configuration file.',
        th: 'พวกเขาสลับการรับส่งข้อมูลไปยังเซิร์ฟเวอร์สำรองอย่างรวดเร็วและอัปโหลดไฟล์ตั้งค่าฉบับปรับปรุงใหม่',
      },
      {
        id: 'c-8',
        en: 'Within twenty minutes, response times stabilized and system reliability returned to normal levels.',
        th: 'ภายในยี่สิบนาที เวลาการตอบสนองกลับมามีเสถียรภาพ และความน่าเชื่อถือของระบบกลับสู่ระดับปกติ',
      },
      {
        id: 'c-9',
        en: 'During the noon presentation, visiting executives praised the smooth performance and transparent report.',
        th: 'ระหว่างการนำเสนอตอนเที่ยง ผู้บริหารที่มาเยี่ยมชมต่างชื่นชมประสิทธิภาพที่ราบรื่นและรายงานที่โปร่งใส',
        illustration: {
          image: cityScenePresentation,
          caption: 'การนำเสนอผลงานตอนเที่ยงต่อหน้าผู้บริหารที่มาเยี่ยมชมอย่างราบรื่น',
        },
      },
      {
        id: 'c-10',
        en: 'Celebrating the major milestone, Nara smiled over the bright skyline, ready for her next challenge.',
        th: 'ขณะฉลองความสำเร็จครั้งสำคัญ นารายิ้มพลางมองเส้นขอบฟ้าอันสดใส พร้อมรับความท้าทายครั้งต่อไป',
      },
    ],
    dictionary: {
      nara: { pos: 'คำนามเฉพาะ', th: 'นารา (ชื่อตัวละคร)' },
      boarded: { pos: 'คำกริยา', th: 'ขึ้น (รถไฟ/เครื่องบิน)' },
      express: { pos: 'คำคุณศัพท์', th: 'ด่วนพิเศษ, เร่งด่วน' },
      commuter: { pos: 'คำนาม', th: 'ผู้เดินทางไป-กลับที่ทำงานประจำ' },
      train: { pos: 'คำนาม', th: 'รถไฟ' },
      downtown: { pos: 'คำนาม', th: 'ย่านใจกลางเมือง, ย่านธุรกิจ' },
      headquarters: { pos: 'คำนาม', th: 'สำนักงานใหญ่' },
      engineering: { pos: 'คำนาม', th: 'วิศวกรรม, ฝ่ายวิศวกรรม' },
      preparing: { pos: 'คำกริยา', th: 'กำลังเตรียมตัว, เตรียมพร้อม' },
      cloud: { pos: 'คำนาม', th: 'คลาวด์ (ระบบประมวลผลออนไลน์)' },
      analytics: { pos: 'คำนาม', th: 'การวิเคราะห์ข้อมูล' },
      platform: { pos: 'คำนาม', th: 'แพลตฟอร์ม, ระบบงานหลัก' },
      international: { pos: 'คำคุณศัพท์', th: 'ระดับนานาชาติ, ระหว่างประเทศ' },
      sunlit: { pos: 'คำคุณศัพท์', th: 'ที่มีแสงแดดส่องถึง' },
      terrace: { pos: 'คำนาม', th: 'ระเบียง, ลานชมวิว' },
      reviewed: { pos: 'คำกริยา', th: 'ทบทวน, ตรวจสอบ' },
      final: { pos: 'คำคุณศัพท์', th: 'ขั้นสุดท้าย, สุดท้าย' },
      timeline: { pos: 'คำนาม', th: 'กำหนดการ, เส้นเวลาโครงการ' },
      sleek: { pos: 'คำคุณศัพท์', th: 'เรียบหรู, ทันสมัย, บางเฉียบ' },
      tablet: { pos: 'คำนาม', th: 'แท็บเล็ต' },
      minutes: { pos: 'คำนาม', th: 'นาที (พหูพจน์)' },
      later: { pos: 'คำวิเศษณ์', th: 'ต่อมา, ภายหลัง' },
      urgent: { pos: 'คำคุณศัพท์', th: 'เร่งด่วน' },
      alert: { pos: 'คำนาม', th: 'การแจ้งเตือน, สัญญาณเตือน' },
      appeared: { pos: 'คำกริยา', th: 'ปรากฏขึ้น' },
      monitoring: { pos: 'คำนาม', th: 'การเฝ้าระวัง, การตรวจสอบระบบ' },
      dashboard: { pos: 'คำนาม', th: 'แดชบอร์ด, หน้าจอสรุปข้อมูล' },
      inside: { pos: 'คำบุพบท', th: 'ข้างใน, ภายใน' },
      glass: { pos: 'คำนาม', th: 'กระจก' },
      room: { pos: 'คำนาม', th: 'ห้อง' },
      sudden: { pos: 'คำคุณศัพท์', th: 'กะทันหัน, ฉับพลัน' },
      outage: { pos: 'คำนาม', th: 'เหตุระบบล่ม, การขัดข้องของไฟฟ้า/เครือข่าย' },
      threatened: { pos: 'คำกริยา', th: 'คุกคาม, เสี่ยงที่จะทำให้เกิด' },
      delay: { pos: 'คำกริยา', th: 'ทำให้ล่าช้า, เลื่อนออกไป' },
      regional: { pos: 'คำคุณศัพท์', th: 'ระดับภูมิภาค' },
      demonstration: { pos: 'คำนาม', th: 'การสาธิต, การแสดงการทำงาน' },
      scheduled: { pos: 'คำคุณศัพท์', th: 'ที่ถูกกำหนดตารางเวลาไว้' },
      noon: { pos: 'คำนาม', th: 'เวลาเที่ยงวัน' },
      calmly: { pos: 'คำวิเศษณ์', th: 'อย่างใจเย็น, อย่างสงบ' },
      gathered: { pos: 'คำกริยา', th: 'รวบรวม, เรียกประชุม' },
      colleagues: { pos: 'คำนาม', th: 'เพื่อนร่วมงาน' },
      assigned: { pos: 'คำกริยา', th: 'มอบหมายงาน' },
      clear: { pos: 'คำคุณศัพท์', th: 'ชัดเจน' },
      troubleshooting: { pos: 'คำนาม', th: 'การแก้ไขปัญหาทางเทคนิค' },
      tasks: { pos: 'คำนาม', th: 'ภารกิจ, งานที่ต้องทำ' },
      specialist: { pos: 'คำนาม', th: 'ผู้เชี่ยวชาญเฉพาะด้าน' },
      quickly: { pos: 'คำวิเศษณ์', th: 'อย่างรวดเร็ว' },
      switched: { pos: 'คำกริยา', th: 'สลับเปลี่ยน, ย้ายระบบ' },
      traffic: { pos: 'คำนาม', th: 'ปริมาณการรับส่งข้อมูล, การจราจร' },
      backup: { pos: 'คำคุณศัพท์', th: 'สำรอง (ระบบ/ข้อมูลสำรอง)' },
      uploaded: { pos: 'คำกริยา', th: 'อัปโหลด, ส่งไฟล์ขึ้นระบบ' },
      revised: { pos: 'คำคุณศัพท์', th: 'ฉบับปรับปรุง, ที่แก้ไขใหม่แล้ว' },
      configuration: { pos: 'คำนาม', th: 'การตั้งค่าระบบ' },
      file: { pos: 'คำนาม', th: 'ไฟล์, แฟ้มข้อมูล' },
      within: { pos: 'คำบุพบท', th: 'ภายใน (ระยะเวลา/ขอบเขต)' },
      twenty: { pos: 'คำคุณศัพท์', th: 'ยี่สิบ (20)' },
      response: { pos: 'คำนาม', th: 'การตอบสนอง' },
      times: { pos: 'คำนาม', th: 'ระยะเวลา, ช่วงเวลา' },
      stabilized: { pos: 'คำกริยา', th: 'กลับมามีเสถียรภาพ, คงที่' },
      reliability: { pos: 'คำนาม', th: 'ความน่าเชื่อถือ, ความเสถียร' },
      returned: { pos: 'คำกริยา', th: 'กลับคืนสู่' },
      normal: { pos: 'คำคุณศัพท์', th: 'ปกติ, ตามมาตรฐาน' },
      levels: { pos: 'คำนาม', th: 'ระดับต่างๆ' },
      visiting: { pos: 'คำคุณศัพท์', th: 'ที่มาเยี่ยมชม, ที่มาเยือน' },
      executives: { pos: 'คำนาม', th: 'ผู้บริหารระดับสูง' },
      praised: { pos: 'คำกริยา', th: 'ชื่นชม, ยกย่อง' },
      smooth: { pos: 'คำคุณศัพท์', th: 'ราบรื่น, ลื่นไหล' },
      performance: { pos: 'คำนาม', th: 'ประสิทธิภาพ, ผลการดำเนินงาน' },
      transparent: { pos: 'คำคุณศัพท์', th: 'โปร่งใส, ตรวจสอบได้ชัดเจน' },
      celebrating: { pos: 'คำกริยา', th: 'กำลังเฉลิมฉลอง' },
      major: { pos: 'คำคุณศัพท์', th: 'สำคัญยิ่ง, ครั้งใหญ่' },
      milestone: { pos: 'คำนาม', th: 'หมุดหมายสำคัญ, ความสำเร็จก้าวใหญ่' },
      smiled: { pos: 'คำกริยา', th: 'ยิ้ม' },
      bright: { pos: 'คำคุณศัพท์', th: 'สดใส, สว่างไสว' },
      skyline: { pos: 'คำนาม', th: 'เส้นขอบฟ้าของตึกในเมือง' },
      ready: { pos: 'คำคุณศัพท์', th: 'พร้อม' },
      next: { pos: 'คำคุณศัพท์', th: 'ถัดไป, ต่อไป' },
      challenge: { pos: 'คำนาม', th: 'ความท้าทาย' },
    },
    quiz: [
      {
        id: 'cq-1',
        question: 'What was Nara’s engineering team preparing to launch?',
        questionTh: 'ทีมวิศวกรรมของนารากำลังเตรียมเปิดตัวผลิตภัณฑ์ใด?',
        options: [
          'A new express commuter train line',
          'A cloud analytics platform for international clients',
          'A tablet manufacturing factory',
          'A glass conference center downtown',
        ],
        correctIndex: 1,
        explanationTh:
          'ในประโยคที่ 2 ระบุว่าทีมกำลังเตรียมเปิดตัวแพลตฟอร์มวิเคราะห์ข้อมูลบนคลาวด์ (cloud analytics platform) สำหรับลูกค้านานาชาติ',
      },
      {
        id: 'cq-2',
        question: 'What problem appeared on the monitoring dashboard?',
        questionTh: 'ปัญหาใดที่เกิดขึ้นบนแดชบอร์ดตรวจสอบระบบ?',
        options: [
          'The noon presentation slides were missing',
          'The visiting executives canceled their trip',
          'A sudden network outage threatened to delay the demonstration',
          'The office terrace was closed for repairs',
        ],
        correctIndex: 2,
        explanationTh:
          'เกิดเหตุเครือข่ายขัดข้องกะทันหัน (sudden network outage) ซึ่งเสี่ยงจะทำให้การสาธิตสินค้าตอนเที่ยงล่าช้า',
      },
      {
        id: 'cq-3',
        question: 'How did the team resolve the technical issue?',
        questionTh: 'ทีมงานแก้ไขปัญหาทางเทคนิคนี้ได้อย่างไร?',
        options: [
          'By postponing the launch until next month',
          'By switching traffic to a backup server and uploading a revised configuration file',
          'By replacing every tablet in the conference room',
          'By calling an outside commuter service',
        ],
        correctIndex: 1,
        explanationTh:
          'พวกเขาสลับการรับส่งข้อมูลไปยังเซิร์ฟเวอร์สำรอง (backup server) และอัปโหลดไฟล์ตั้งค่าฉบับปรับปรุงใหม่ (revised configuration file)',
      },
      {
        id: 'cq-4',
        question: 'In TOEIC business English, what does "milestone" best mean?',
        questionTh: 'ในภาษาอังกฤษธุรกิจ/TOEIC คำว่า "milestone" มีความหมายว่าอะไร?',
        options: [
          'ปัญหาขัดข้องทางเครือข่าย',
          'เอกสารเบิกค่าเดินทาง',
          'หมุดหมายสำคัญหรือความสำเร็จก้าวใหญ่ของโครงการ',
          'การประชุมประจำเช้าวันจันทร์',
        ],
        correctIndex: 2,
        explanationTh:
          '"milestone" (คำนาม) แปลว่า หมุดหมายสำคัญ หรือความสำเร็จก้าวใหญ่ที่โครงการบรรลุได้',
      },
    ],
  },
  ...PRACTICAL_STORIES,
]

/**
 * Resolve a Thai dictionary entry for any English word:
 * Priority: user custom dictionary -> current story dictionary -> core dictionary -> simple morphological fallback.
 */
export function lookupWordMeaning(word, storyDictionary = {}, customDictionary = {}) {
  const key = normalizeWord(word)
  if (!key) return null

  if (customDictionary[key]) return customDictionary[key]
  if (storyDictionary[key]) return storyDictionary[key]
  if (CORE_DICTIONARY[key]) return CORE_DICTIONARY[key]

  // Simple English inflection fallback (plurals / -ed / -ing)
  const candidates = []
  if (key.endsWith('ies') && key.length > 4) candidates.push(`${key.slice(0, -3)}y`)
  if (key.endsWith('es') && key.length > 3) candidates.push(key.slice(0, -2))
  if (key.endsWith('s') && key.length > 3) candidates.push(key.slice(0, -1))
  if (key.endsWith('ed') && key.length > 4) {
    candidates.push(key.slice(0, -2))
    candidates.push(key.slice(0, -1))
  }
  if (key.endsWith('ing') && key.length > 5) {
    candidates.push(key.slice(0, -3))
    candidates.push(`${key.slice(0, -3)}e`)
  }

  for (const cand of candidates) {
    if (customDictionary[cand]) return customDictionary[cand]
    if (storyDictionary[cand]) return storyDictionary[cand]
    if (CORE_DICTIONARY[cand]) return CORE_DICTIONARY[cand]
  }

  return null
}
