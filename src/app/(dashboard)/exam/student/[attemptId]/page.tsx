"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

export default function DoExam() {
  const { attemptId } = useParams();
  const router = useRouter();
  const [instance, setInstance] = useState<any>(null);
  const [answers, setAnswers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!attemptId) return;
    const fetchAttempt = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/exam/exam-attempts/${attemptId}`,
          { withCredentials: true }
        );
        setInstance(res.data.instance);

        const initAnswers = res.data.instance.questions.map((q: any) => ({
          questionId: q._id,
          chosenAnswers: [],
        }));
        setAnswers(initAnswers);
      } catch (err) {
        console.error(err);
        toast.error("Không thể tải đề thi!");
      } finally {
        setLoading(false);
      }
    };
    fetchAttempt();
  }, [attemptId]);

  const handleSelect = (questionId: string, index: number) => {
    setAnswers((prev) =>
      prev.map((a) =>
        a.questionId === questionId
          ? {
              ...a,
              chosenAnswers: a.chosenAnswers.includes(index)
                ? a.chosenAnswers.filter((x: number) => x !== index)
                : [...a.chosenAnswers, index],
            }
          : a
      )
    );
  };

  const handleSubmit = async () => {
    if (!confirm("Bạn chắc chắn muốn nộp bài?")) return;
    try {
      setSubmitting(true);
      const res = await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/exam-attempts/${attemptId}/submit`,
        { answers },
        { withCredentials: true }
      );
      toast.success(`Nộp bài thành công! Điểm: ${res.data.score}`);
      router.push("/groups");
    } catch (err) {
      console.error(err);
      toast.error("Nộp bài thất bại!");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-6 text-center">Đang tải đề thi...</div>;
  if (!instance)
    return (
      <div className="p-6 text-center text-red-500">Không tìm thấy đề thi</div>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold mb-6 text-center">{instance.title}</h1>

      {instance.questions.map((q: any, idx: number) => {
        const chosen =
          answers.find((a) => a.questionId === q._id)?.chosenAnswers || [];
        const required = q.answers ? q.answers.length : 1;

        return (
          <div
            key={q._id}
            className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between mb-2">
              <p className="font-semibold">
                {idx + 1}. {q.question}
              </p>
              <span className="text-sm text-gray-500">
                Chọn {required} đáp án
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {q.options.map((opt: string, i: number) => (
                <label
                  key={i}
                  className={`flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-gray-100 transition ${
                    chosen.includes(i) ? "bg-blue-100 border-blue-400" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    className="accent-blue-500"
                    checked={chosen.includes(i)}
                    onChange={() => handleSelect(q._id, i)}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        );
      })}

      <div className="text-center mt-6">
        <Button onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Đang nộp..." : "Nộp bài"}
        </Button>
      </div>
    </div>
  );
}
