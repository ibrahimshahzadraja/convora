"use client"
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from 'react-toastify';
import { MdOutlineAlternateEmail } from "react-icons/md";
import { MdOutlineLock } from "react-icons/md";

export default function Login(){

    const router = useRouter();

    const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
    const onSubmit = async (info) => {
        const response = await fetch("/api/users/login", {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(info),
          });
          const data = await response.json();
          if(data.data?.isVerified === false){
            router.push("/verify");
          }
          if(data.success){
            localStorage.setItem("username", "");
            localStorage.setItem("email", "");
            localStorage.setItem("profilePicture", "");
            toast.success(data.message);
            router.push("/");
          } else if(data.success && !data.data?.isVerified){
            toast.warn(data.message);
            router.push("/verify");
          } else{
            toast.error(data.message);
          }
    }

    return(
        <>
        <main className="bg-black min-h-screen py-5 flex flex-col items-center">
            <div className="flex items-center justify-center gap-2 my-8">
                <img src="/logo.png" alt="Convora Logo" className="w-12 h-12" />
                <h1 className='text-2xl font-semibold text-[#504F50]'>Convora</h1>
            </div>
            <h1 className="text-white text-2xl font-semibold mt-8">LOGIN</h1>
            <form onSubmit={handleSubmit(onSubmit)} id='signup-form' className='flex flex-col mt-2 items-center justify-center h-full gap-5 sm:w-[320px] w-[75%]' autoComplete="off">
                <div className="w-full">
                    <div className="relative">
                        <input type="email" placeholder=" " className='w-full bg-[#262626] px-3 pt-4 pb-1 rounded-md border-[1px] border-[#4d4d4d] text-[#cfcfcf] text-sm peer placeholder-transparent focus:outline-none' {...register("email", {required: {value: true, message: "This field is required"}, maxLength: {value: 50, message: 'Email must be at most 50 characters long.'}})} />
                        <label className='absolute text-sm left-3 top-2.5 text-[#cfcfcf] transition-all duration-200 peer-focus:text-xs peer-focus:top-1 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:top-1'>
                            <div className="flex items-center gap-2">
                                <MdOutlineAlternateEmail className="w-4 h-4" />
                                <p>Email</p>
                            </div>
                        </label>
                    </div>
                    {errors.email && <div className='text-red-600 mt-1'>{errors.email.message}</div>}
                </div>
                <div className="w-full">
                    <div className="relative">
                        <input type="password" placeholder=" " className='w-full bg-[#262626] px-3 pt-4 pb-1 rounded-md border-[1px] border-[#4d4d4d] text-[#cfcfcf] text-sm peer placeholder-transparent focus:outline-none' {...register("password", {required: {value: true, message: "This field is required"}, minLength: {value: 8, message: "Password must be at least 8 characters long."}, maxLength: {value: 20, message: 'Password must be at most 20 characters long.'}})} />
                        <label className='absolute text-sm left-3 top-2.5 text-[#cfcfcf] transition-all duration-200 peer-focus:text-xs peer-focus:top-1 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:top-1'>
                            <div className="flex items-center gap-2">
                                <MdOutlineLock className="w-4 h-4" />
                                <p>Password</p>
                            </div>
                        </label>
                    </div>
                    {errors.password && <div className='text-red-600 mt-1'>{errors.password.message}</div>}
                </div>
                <div className="flex justify-between items-center w-full text-[hsl(0,0%,80%)] sm:text-base text-sm">
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="sm:w-11 w-9 sm:h-6 h-4 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 rounded-full peer transition-all duration-300"></div>
                      <div className="absolute sm:left-1 sm:top-1 sm:w-4 w-3 sm:h-4 h-3 bg-[hsl(0,0%,30%)] rounded-full transition-all duration-300 sm:peer-checked:translate-x-5 peer-checked:translate-x-6"></div>
                    </label>
                    <p>Remember Me</p>
                  </div>
                  <Link href="/forgot-password">Forgot Password?</Link>
                </div>
                <button disabled={isSubmitting} type='submit' className="w-[70%] rounded-3xl text-white bg-[#1317DD] hover:bg-[#181aa3] py-2 font-semibold text-lg">
                    {isSubmitting && <svg aria-hidden="true" role="status" className="inline w-4 h-4 me-3 text-white animate-spin" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="#E5E7EB"/>
                        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentColor"/>
                    </svg>}
                    {isSubmitting ? "Loging in..." : "Log In"}
                </button>
                <p className="mt-6">Don't have an account? <Link href={"/signup"} className="text-blue-600 cursor-pointer">Register Now</Link></p>
            </form>
        </main>
        </>
    )
}