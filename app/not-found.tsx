"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const NotFound = () => {
  const router = useRouter();
  const [timer, setTimer] = useState(3);

  // handle count down for redirect to the dashboard
  useEffect(() => {
    if (timer <= 0) return;
    const timerId = setTimeout(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timerId);
  }, [timer]);

  // handle the redirect itself
  useEffect(() => {
    const redirectTime = setTimeout(() => {
      router.push("/");
    }, 3000);

    // clean up

    return () => {
      clearTimeout(redirectTime);
    };
  }, [router]);

  return (
    <div className="min-h-screen gap-4 flex flex-col justify-center items-center">
      <h1 className="text-xl text-red-500 font-semibold">
        404 - Page Not Found
      </h1>
      <span className="text-base">
        Redirecting in <span className="text-xl text-red-500">{timer}</span>{" "}
        seconds to Dashboard
      </span>
    </div>
  );
};

export default NotFound;
