# ปฏิบัติการสัปดาห์ที่ 2: เปรียบเทียบ REST และ GraphQL ด้วยการทดลองจริง

## วัตถุประสงค์ของปฏิบัติการ

เมื่อทำปฏิบัติการนี้เสร็จสิ้น ผู้เรียนจะสามารถ

1. สร้าง endpoint แบบ REST และแบบ GraphQL สำหรับข้อมูลชุดเดียวกันได้
2. เปรียบเทียบจำนวนคำขอ (request) และปริมาณข้อมูลที่ได้รับกลับระหว่าง REST และ GraphQL ได้ด้วยตนเอง
3. เขียน GraphQL Query เพื่อเลือกเฉพาะฟิลด์ข้อมูลที่ต้องการได้
4. อธิบายปัญหา over-fetching และ under-fetching จากผลการทดลองจริงที่ตนเองสร้างขึ้น

ปฏิบัติการนี้ต่อยอดจากเนื้อหาบรรยายในเอกสาร `wk02.md` และต่อเนื่องจากโครงสร้างโปรเจกต์ `student-api` ที่สร้างไว้ในปฏิบัติการสัปดาห์ที่ 1 (`wk01-lab.md`) เป็นส่วนหนึ่งของการประเมินผล CLO1 (ใบงานส่งสัปดาห์ที่ 2) ตามที่กำหนดไว้ใน `course_plan.md`

## เวลาที่ใช้

| ช่วงเวลา | กิจกรรม |
| --- | --- |
| 0-15 นาที | ทบทวนเนื้อหาสัปดาห์ที่ 1 (Review W1) |
| 15-90 นาที | เปรียบเทียบ REST กับ GraphQL ด้วยตัวอย่างจริง |
| 90-120 นาที | ทดลองสร้าง Query แบบ GraphQL เทียบกับ REST endpoint |

## เครื่องมือที่ต้องใช้

1. โปรเจกต์ `student-api` จากปฏิบัติการสัปดาห์ที่ 1
2. Node.js และ npm
3. Postman
4. ไลบรารี `express-graphql` และ `graphql`

---

## ส่วนที่ 1: ทบทวนเนื้อหาสัปดาห์ที่ 1 (0-15 นาที)

### ขั้นตอนที่ 1.1 ตรวจสอบโปรเจกต์เดิม

เปิดโฟลเดอร์ `student-api` ที่สร้างไว้ในสัปดาห์ที่แล้ว และตรวจสอบว่ายังสามารถรันเซิร์ฟเวอร์ได้ปกติ

```bash
cd student-api
npm run dev
```

ทดสอบเรียก `GET http://localhost:3000/api/v1/students` ด้วย Postman เพื่อยืนยันว่า route เดิมยังทำงานถูกต้อง

### ขั้นตอนที่ 1.2 ทบทวนแนวคิดสำคัญ

ก่อนเริ่มปฏิบัติการ ให้ทบทวนหัวข้อต่อไปนี้จากเอกสารบรรยาย `wk02.md` ร่วมกัน

1. REST คืออะไร และมีข้อจำกัดใดบ้างเมื่อ client ต้องการข้อมูลที่ซับซ้อน
2. GraphQL แก้ปัญหา over-fetching และ under-fetching ได้อย่างไร
3. โครงสร้างของ GraphQL Schema ประกอบด้วยอะไรบ้าง

### จุดตรวจสอบที่ 1

- เซิร์ฟเวอร์จากสัปดาห์ที่ 1 รันได้โดยไม่มีข้อผิดพลาด
- สามารถอธิบายความแตกต่างระหว่าง REST และ GraphQL ได้อย่างน้อย 2 ประเด็นก่อนเริ่มลงมือปฏิบัติ

---

## ส่วนที่ 2: เปรียบเทียบ REST กับ GraphQL ด้วยตัวอย่างจริง (15-90 นาที)

### ขั้นตอนที่ 2.1 ขยายข้อมูลจำลองให้มีความสัมพันธ์ระหว่างข้อมูล

แก้ไขไฟล์ `index.js` ในส่วนข้อมูลจำลอง ให้เพิ่มข้อมูลรายวิชาและเชื่อมโยงกับนักศึกษา เพื่อจำลองสถานการณ์ที่ข้อมูลมีความสัมพันธ์กัน (nested data) ซึ่งเป็นกรณีที่มักเกิดปัญหา under-fetching ใน REST

```javascript
let students = [
  {
    id: 1,
    name: "สมชาย ใจดี",
    major: "วิทยาการคอมพิวเตอร์",
    email: "somchai@example.com",
    phone: "080-000-0001",
    courseIds: [101, 102],
  },
  {
    id: 2,
    name: "สมหญิง รักเรียน",
    major: "เทคโนโลยีสารสนเทศ",
    email: "somying@example.com",
    phone: "080-000-0002",
    courseIds: [102],
  },
];

let courses = [
  { id: 101, courseName: "การเขียนโปรแกรมเบื้องต้น", credit: 3 },
  { id: 102, courseName: "โครงสร้างข้อมูล", credit: 3 },
];
```

### ขั้นตอนที่ 2.2 สร้าง REST Endpoint สำหรับข้อมูลที่มีความสัมพันธ์กัน

เพิ่ม route ต่อไปนี้ในไฟล์ `index.js` เพื่อคืนข้อมูลนักศึกษาพร้อมรายวิชาที่ลงทะเบียน

```javascript
app.get("/api/v1/students/:id/full", (req, res) => {
  const id = Number(req.params.id);
  const student = students.find((s) => s.id === id);

  if (!student) {
    return res.status(404).json({ message: "ไม่พบข้อมูลนักศึกษา" });
  }

  const studentCourses = courses.filter((c) =>
    student.courseIds.includes(c.id)
  );

  res.status(200).json({
    message: "สำเร็จ",
    data: { ...student, courses: studentCourses },
  });
});
```

### ขั้นตอนที่ 2.3 ทดสอบและสังเกตปัญหา Over-fetching ด้วย Postman

ทดสอบ `GET http://localhost:3000/api/v1/students/1/full` ด้วย Postman แล้วสังเกตผลลัพธ์

```json
{
  "message": "สำเร็จ",
  "data": {
    "id": 1,
    "name": "สมชาย ใจดี",
    "major": "วิทยาการคอมพิวเตอร์",
    "email": "somchai@example.com",
    "phone": "080-000-0001",
    "courseIds": [101, 102],
    "courses": [
      { "id": 101, "courseName": "การเขียนโปรแกรมเบื้องต้น", "credit": 3 },
      { "id": 102, "courseName": "โครงสร้างข้อมูล", "credit": 3 }
    ]
  }
}
```

**ข้อสังเกต (Over-fetching):** สมมติว่าหน้าจอที่ต้องการแสดงผลต้องการเพียง `name` และรายชื่อ `courseName` เท่านั้น แต่ระบบ REST ข้างต้นคืนค่าฟิลด์อื่นที่ไม่จำเป็น เช่น `email`, `phone`, `courseIds` มาด้วยทุกครั้ง นี่คือปัญหา over-fetching ที่กล่าวถึงในเอกสารบรรยาย

### ขั้นตอนที่ 2.4 สังเกตปัญหา Under-fetching

ทดลองใช้ endpoint เดิมจากสัปดาห์ที่ 1 คือ `GET /api/v1/students/1` (ที่ยังไม่มีข้อมูลรายวิชาผูกมาด้วย) และสังเกตว่าหากต้องการทราบชื่อรายวิชาที่นักศึกษาคนนี้ลงทะเบียน จะต้องเรียกคำขอเพิ่มเติมไปที่ `GET /api/v1/courses/101` และ `GET /api/v1/courses/102` แยกต่างหาก รวมเป็น 3 คำขอ เพื่อให้ได้ข้อมูลครบตามที่ต้องการ นี่คือปัญหา under-fetching

**บันทึกผลการสังเกต:** ให้จดจำนวนคำขอ (request) ที่ต้องใช้ในแต่ละแนวทาง เพื่อนำไปเปรียบเทียบกับ GraphQL ในส่วนถัดไป

### จุดตรวจสอบที่ 2

- ทดสอบ endpoint `/api/v1/students/:id/full` สำเร็จ และได้ผลลัพธ์ครบตามโครงสร้างที่กำหนด
- สามารถระบุฟิลด์ที่เป็นตัวอย่างของ over-fetching ได้อย่างน้อย 2 ฟิลด์
- สามารถอธิบายจำนวนคำขอที่ต้องใช้เพื่อให้ได้ข้อมูลครบถ้วนในกรณี under-fetching

---

## ส่วนที่ 3: ทดลองสร้าง Query แบบ GraphQL เทียบกับ REST Endpoint (90-120 นาที)

### ขั้นตอนที่ 3.1 ติดตั้งไลบรารีที่จำเป็น

```bash
npm install express-graphql graphql
```

### ขั้นตอนที่ 3.2 สร้าง GraphQL Schema

สร้างไฟล์ใหม่ชื่อ `schema.js`

```javascript
const { buildSchema } = require("graphql");

const schema = buildSchema(`
  type Course {
    id: ID!
    courseName: String!
    credit: Int!
  }

  type Student {
    id: ID!
    name: String!
    major: String!
    email: String!
    phone: String!
    courses: [Course!]!
  }

  type Query {
    student(id: ID!): Student
    students: [Student!]!
  }
`);

module.exports = schema;
```

### ขั้นตอนที่ 3.3 สร้าง Resolver

Resolver คือฟังก์ชันที่กำหนดวิธีการดึงข้อมูลจริงเมื่อมีการเรียก Query แต่ละประเภท สร้างไฟล์ `resolvers.js`

```javascript
let students = [
  {
    id: 1,
    name: "สมชาย ใจดี",
    major: "วิทยาการคอมพิวเตอร์",
    email: "somchai@example.com",
    phone: "080-000-0001",
    courseIds: [101, 102],
  },
  {
    id: 2,
    name: "สมหญิง รักเรียน",
    major: "เทคโนโลยีสารสนเทศ",
    email: "somying@example.com",
    phone: "080-000-0002",
    courseIds: [102],
  },
];

let courses = [
  { id: 101, courseName: "การเขียนโปรแกรมเบื้องต้น", credit: 3 },
  { id: 102, courseName: "โครงสร้างข้อมูล", credit: 3 },
];

function resolveStudent(student) {
  return {
    ...student,
    courses: courses.filter((c) => student.courseIds.includes(c.id)),
  };
}

const root = {
  student: ({ id }) => {
    const student = students.find((s) => s.id === Number(id));
    return student ? resolveStudent(student) : null;
  },
  students: () => students.map(resolveStudent),
};

module.exports = root;
```

### ขั้นตอนที่ 3.4 เชื่อมต่อ GraphQL เข้ากับ Express

แก้ไขไฟล์ `index.js` เพิ่มส่วนต่อไปนี้

```javascript
const { graphqlHTTP } = require("express-graphql");
const schema = require("./schema");
const root = require("./resolvers");

app.use(
  "/graphql",
  graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true, // เปิดใช้งานหน้าทดสอบ GraphiQL ผ่านเบราว์เซอร์
  })
);
```

รันเซิร์ฟเวอร์ใหม่ แล้วเปิดเบราว์เซอร์ไปที่ `http://localhost:3000/graphql` จะพบหน้าเครื่องมือ GraphiQL สำหรับทดลองเขียนและรัน Query ได้ทันที

### ขั้นตอนที่ 3.5 ทดลองเขียน Query เพื่อแก้ปัญหา Over-fetching

ในหน้า GraphiQL ทดลองพิมพ์ Query ต่อไปนี้ เพื่อขอเฉพาะ `name` และชื่อรายวิชา โดยไม่ขอฟิลด์อื่นที่ไม่จำเป็น

```graphql
query {
  student(id: 1) {
    name
    courses {
      courseName
    }
  }
}
```

ผลลัพธ์ที่ได้รับกลับ

```json
{
  "data": {
    "student": {
      "name": "สมชาย ใจดี",
      "courses": [
        { "courseName": "การเขียนโปรแกรมเบื้องต้น" },
        { "courseName": "โครงสร้างข้อมูล" }
      ]
    }
  }
}
```

**เปรียบเทียบกับขั้นตอนที่ 2.3:** สังเกตว่าผลลัพธ์จาก GraphQL ไม่มีฟิลด์ `email`, `phone` หรือ `courseIds`ติดมาด้วยเหมือนกรณี REST เนื่องจากผู้เรียกเป็นผู้กำหนดฟิลด์ที่ต้องการเองตั้งแต่ต้น

### ขั้นตอนที่ 3.6 ทดลองเขียน Query เพื่อแก้ปัญหา Under-fetching

ทดลอง Query ที่รวมข้อมูลจากหลาย resource ไว้ในคำขอเดียว

```graphql
query {
  students {
    name
    major
    courses {
      courseName
      credit
    }
  }
}
```

**เปรียบเทียบกับขั้นตอนที่ 2.4:** สังเกตว่า Query เดียวนี้ให้ข้อมูลนักศึกษาทุกคนพร้อมรายวิชาที่ลงทะเบียนครบถ้วน โดยใช้เพียง 1 คำขอ ในขณะที่แนวทาง REST เดิมต้องใช้หลายคำขอเพื่อให้ได้ข้อมูลชุดเดียวกัน

### ขั้นตอนที่ 3.7 บันทึกผลการเปรียบเทียบ

จัดทำตารางสรุปผลการทดลองของตนเอง โดยใช้รูปแบบต่อไปนี้เป็นแนวทาง

| หัวข้อเปรียบเทียบ | REST (`/students/:id/full`) | GraphQL |
| --- | --- | --- |
| จำนวนคำขอที่ใช้เพื่อดูชื่อและรายวิชาของนักศึกษา 1 คน | 1 คำขอ (แต่ได้ฟิลด์เกินความจำเป็น) | 1 คำขอ (ได้เฉพาะฟิลด์ที่ต้องการ) |
| จำนวนคำขอที่ใช้เพื่อดูชื่อและรายวิชาของนักศึกษาทุกคน | มากกว่า 1 คำขอ หากต้องแยกดึงข้อมูลรายวิชา | 1 คำขอ |
| ฟิลด์ที่ได้รับเกินความจำเป็น (over-fetching) | มี เช่น `email`, `phone`, `courseIds` | ไม่มี |

### จุดตรวจสอบที่ 3

- ติดตั้งและเชื่อมต่อ GraphQL เข้ากับ Express สำเร็จ สามารถเปิดหน้า GraphiQL ได้
- ทดลอง Query ทั้ง 2 แบบในขั้นตอนที่ 3.5 และ 3.6 ได้ผลลัพธ์ถูกต้องตามที่คาดหวัง
- จัดทำตารางเปรียบเทียบผลการทดลองของตนเองได้ครบถ้วน

---

## ส่วนต่อยอด: แบบฝึกหัดเพิ่มเติมด้วยตนเอง

### แบบฝึกหัดที่ 1: เพิ่ม Mutation ใน GraphQL

เพิ่ม Mutation สำหรับสร้างนักศึกษาใหม่ใน GraphQL Schema โดยให้มีลักษณะการทำงานเทียบเท่ากับ `POST /api/v1/students` ใน REST

```graphql
type Mutation {
  createStudent(name: String!, major: String!, email: String!, phone: String!): Student!
}
```

ให้เขียน resolver สำหรับ Mutation ดังกล่าว จากนั้นทดสอบด้วย Query ต่อไปนี้ในหน้า GraphiQL

```graphql
mutation {
  createStudent(
    name: "วิชัย ตั้งใจเรียน"
    major: "วิศวกรรมซอฟต์แวร์"
    email: "wichai@example.com"
    phone: "080-000-0003"
  ) {
    id
    name
  }
}
```

### แบบฝึกหัดที่ 2: ทดลองวัดขนาดข้อมูล (Payload Size)

ใช้ Postman ทดสอบเรียก REST endpoint `/api/v1/students/1/full` และ GraphQL Query ที่ขอเฉพาะ `name` กับ `courses.courseName` จากนั้นเปรียบเทียบขนาดของ response body (สามารถดูได้จากแท็บ response ของ Postman) และบันทึกผลว่าแบบใดมีขนาดเล็กกว่า พร้อมอธิบายเหตุผล

### แบบฝึกหัดที่ 3: ออกแบบ Query ผสมหลาย Resource

เพิ่มชนิดข้อมูลใหม่ชื่อ `Instructor` (อาจารย์ผู้สอน) ที่มีฟิลด์ `id`, `name` และความสัมพันธ์กับ `Course` (อาจารย์หนึ่งคนสอนได้หลายวิชา) จากนั้นเขียน Query เดียวที่ดึงข้อมูลนักศึกษา รายวิชาที่ลงทะเบียน และชื่ออาจารย์ผู้สอนแต่ละวิชา พร้อมกันในคำขอเดียว

### แบบฝึกหัดที่ 4: วิเคราะห์ข้อจำกัดของ GraphQL

จากที่ได้ทดลองใช้งานจริงในปฏิบัติการนี้ ให้เขียนวิเคราะห์สั้น ๆ (ไม่เกิน 1 หน้ากระดาษ) ตอบคำถามต่อไปนี้

1. หากต้องทำระบบแคช (cache) ผลลัพธ์ของ Query จะพบความยากลำบากใดบ้าง เมื่อเทียบกับการทำแคช REST endpoint ด้วย URL
2. หากผู้ใช้งานภายนอกส่ง Query ที่ซ้อนกันหลายชั้น (nested query) เช่น ขอข้อมูลนักศึกษา แล้วขอรายวิชาของนักศึกษา แล้วขออาจารย์ของแต่ละรายวิชา จะส่งผลต่อประสิทธิภาพของเซิร์ฟเวอร์อย่างไร

### เกณฑ์การประเมินแบบฝึกหัดต่อยอด (สำหรับผู้เรียนใช้ตรวจสอบตนเอง)

| รายการ | ผ่านเกณฑ์เมื่อ |
| --- | --- |
| แบบฝึกหัดที่ 1 | เรียก Mutation `createStudent` ผ่าน GraphiQL แล้วมีข้อมูลนักศึกษาใหม่เพิ่มขึ้นจริง และ query `students` แสดงข้อมูลใหม่นี้ |
| แบบฝึกหัดที่ 2 | มีตารางหรือบันทึกเปรียบเทียบขนาด payload พร้อมตัวเลขจริงจาก Postman และคำอธิบายเหตุผล |
| แบบฝึกหัดที่ 3 | Query เดียวคืนข้อมูลนักศึกษา รายวิชา และชื่ออาจารย์ผู้สอนได้ครบถ้วนโดยไม่ error |
| แบบฝึกหัดที่ 4 | มีคำตอบครบทั้ง 2 ข้อ พร้อมเหตุผลที่อ้างอิงจากผลการทดลองจริงของตนเอง ไม่ใช่การคัดลอกจากเอกสารบรรยาย |

หมายเหตุ: แบบฝึกหัดต่อยอดนี้เป็นการเตรียมความพร้อมสำหรับเนื้อหาสัปดาห์ที่ 3 (RESTful Design & URI Schema) ซึ่งจะกลับมาเน้นการออกแบบ REST API ตามมาตรฐานอย่างละเอียด เนื่องจากรายวิชานี้กำหนดให้ใช้ REST เป็นมาตรฐานหลักในการพัฒนาโครงงานตลอดภาคการศึกษา
