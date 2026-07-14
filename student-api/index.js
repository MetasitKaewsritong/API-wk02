const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;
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

app.use(express.json());

app.get("/health",(req, res) => {
    res.status(200).json({message: "Student API is ready to use!" });
});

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
let nextId = 3;

app.get("/api/v1/students/:id/full", (req, res) => {
  const id = Number(req.params.id);
  const student = students.find((s) => s.id === id);

  if (!student) {
    return res.status(404).json({ message: "Data not found" });
  }

  const studentCourses = courses.filter((c) =>
    student.courseIds.includes(c.id)
  );

  res.status(200).json({
    message: "Success!",
    data: { ...student, courses: studentCourses },
  });
});

// 1. GET: ดึงรายการนักศึกษาทั้งหมด
app.get("/api/v1/students", (req, res) => {
  res.status(200).json({ message: "Success!", data: students });
});

// 2. GET: ดึงข้อมูลนักศึกษารายบุคคลตาม id
app.get("/api/v1/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const student = students.find((s) => s.id === id);

  if (!student) {
    return res.status(404).json({ message: "Data not found" });
  }

  res.status(200).json({ message: "Success!", data: student });
});

// 3. POST: เพิ่มข้อมูลนักศึกษาใหม่
app.post("/api/v1/students", (req, res) => {
  const { name, major } = req.body;

  if (!name || !major) {
    return res
      .status(400)
      .json({ message: "Please specify the id and name" });
  }

  const newStudent = { id: nextId++, name, major };
  students.push(newStudent);

  res.status(201).json({ message: "Data added successfully!", data: newStudent });
});

// 4. PUT: แก้ไขข้อมูลนักศึกษาทั้งระเบียน
app.put("/api/v1/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, major } = req.body;
  const student = students.find((s) => s.id === id);

  if (!student) {
    return res.status(404).json({ message: "Does not found" });
  }

  if (!name || !major) {
    return res
      .status(400)
      .json({ message: "Please specify the id and name" });
  }

  student.name = name;
  student.major = major;

  res.status(200).json({ message: "Data modified successfully!", data: student });
});

// 5. DELETE: ลบข้อมูลนักศึกษา
app.delete("/api/v1/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = students.findIndex((s) => s.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Does not found" });
  }

  students.splice(index, 1);

  res.status(200).json({ message: "Data deleted successfully!" });
});

app.listen(PORT, () => {
    console.log(`Server is running at PORT ${PORT}`)
});
