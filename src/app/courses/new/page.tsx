import Link from "next/link";
import { CourseForm } from "@/components/course-form";

export default function NewCoursePage() {
  return (
    <section className="inner-page container form-page">
      <div className="breadcrumbs">
        <Link href="/">Каталог</Link>
        <span>/</span>
        <span>Добавить курс</span>
      </div>
      <div className="form-heading">
        <span className="eyebrow">НОВАЯ ЗАПИСЬ</span>
        <h1>
          Добавить курс<span className="heading-period">.</span>
        </h1>
        <p>
          Заполните информацию о курсе. ИИ поможет определить подходящую
          категорию.
        </p>
      </div>
      <CourseForm />
    </section>
  );
}
