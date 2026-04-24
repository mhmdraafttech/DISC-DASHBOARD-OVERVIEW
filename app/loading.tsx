"use client";

const loading = ({ className }: { className?: string }) => {
  return (
    <div className={`${className} min-h-screen`}>
      <h1>loading ...</h1>
    </div>
  );
};

export default loading;
