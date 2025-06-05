"use client"
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from 'react-toastify';

export default function Verify() {
  const inputRefs = useRef([]);
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [timer, setTimer] = useState(60);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  const handleInputChange = (e, index) => {
    const value = e.target.value;
    if (value.length === 1 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }

    const updatedOtp = [...otp];
    updatedOtp[index] = value;
    setOtp(updatedOtp);
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const resendCode = async () => {
    const response = await fetch("/api/users/resendCode", {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    const data = await response.json();
    if(data.data?.hasUserId === false){
      toast.error("User not found. Login to resend code!");
      router.push("/login");
    }else if(data.success){
      toast.success(data.message);
      setTimer(60);
    } else{
      toast.error(data.message);
    }
  };

  const verifyCode = async(code) => {
    setIsSubmitting(true);
    const response = await fetch("/api/users/verify", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({verifyCode: code}),
      });
      const data = await response.json();
      if(data.data?.hasUserId === false){
        toast.error("User not found. Login to send code again!");
        router.push("/login")
      }else if(data.success){
        toast.success(data.message)
        localStorage.removeItem("codeEmail");
        localStorage.removeItem("username");
        localStorage.removeItem("email");
        localStorage.removeItem("profilePicture");
        router.push("/");
      } else{
        toast.error(data.message);
        setIsSubmitting(false);
        setOtp(Array(6).fill(""));
        inputRefs.current.forEach(input => {
          if (input) input.value = "";
        });
        if (inputRefs.current[0]) inputRefs.current[0].focus();
      }
  };

  useEffect(() => {
    const timerId = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(timerId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, []);

  useEffect(() => {
    if(!localStorage.getItem("codeEmail") && !localStorage.getItem("userId")){
      router.push("/")
    }
    localStorage.getItem("codeEmail") && setEmail(localStorage.getItem("codeEmail"));
  })

  return (
    <>
      <div className="h-[100vh] w-full bg-black absolute top-0 flex flex-col items-center">
        <div className="flex items-center justify-center gap-2 my-8">
            <img src="/logo.png" alt="Convora Logo" className="w-12 h-12" />
            <h1 className='text-2xl font-semibold text-[#504F50]'>Convora</h1>
        </div>
        <h1 className="text-xl font-bold my-4 leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">Enter OTP Code</h1>
        {email && <p className="mt-10">Code has been sent to {email}</p>}
        <div className="flex flex-col justify-between h-1/6">
          <form id="otp-form" className="flex gap-2 my-10">
            {Array.from({ length: 6 }).map((_, index) => (
              <input key={index} type="text" maxLength="1" className="shadow-xs text-gray-600 flex sm:w-[64px] w-[48px] items-center justify-center rounded-lg border border-stroke bg-white p-2 text-center text-2xl font-medium text-gray-5 outline-none sm:text-4xl dark:border-dark-3 dark:bg-white/5" ref={(el) => (inputRefs.current[index] = el)} onInput={(e) => handleInputChange(e, index)} onKeyDown={(e) => handleKeyDown(e, index)}/>
            ))}
          </form>
        </div>
        {timer > 0 ? (
          <p className="mb-8 mt-14">Resend code in <span className="text-[#00A884]">{timer}</span> s</p>
        ) : (
          <button onClick={resendCode} className="mb-8 mt-14 text-[#00A884] hover:underline cursor-pointer">Resend code</button>
        )}
        <button onClick={() => otp.every(val => val.length === 1) && verifyCode(otp.join(""))} className={`py-2 sm:w-[350px] w-[250px] rounded-xl ${otp.every(val => val.length === 1) && !isSubmitting ? 'bg-[#00A884] cursor-pointer' : 'bg-[#7fb5aa] cursor-not-allowed' }`} disabled={!otp.every(val => val.length === 1) || isSubmitting}>
          {isSubmitting && <svg aria-hidden="true" role="status" className="inline w-4 h-4 me-3 text-white animate-spin" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="#E5E7EB"/>
            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentColor"/>
          </svg>}
          {isSubmitting ? "Loading..." : "Verify"}
        </button>
      </div>
    </>
  );
}
