import React from "react";
import { 
  LuPhone,
  LuMail,
  LuInstagram,
  LuYoutube,
  LuFacebook,
  LuTwitter,
  LuUser,
  LuSearch,
  LuShoppingCart,
  LuHeart,
  LuChevronDown
} from "react-icons/lu";

export default function Navigation() {
  return (
    <nav className="w-full h-[136px] bg-white text-black shadow-md"> 
      <div className="bg-green-600 text-white h-[60px] flex items-center text-sm">
        <div className="container mx-auto flex items-center justify-evenly px-4"> 
          <div className="flex items-center gap-2"> 
            <LuPhone size={16} />
            <span>(225) 555-0118</span>
          </div>
          <div className="flex items-center gap-2">
            <LuMail size={16} />
            <span>michelle.rivera@example.com</span>
          </div>
          <div className="font-semibold text-center hidden md:block">
            Follow us and get a chance to win 80% off
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline">Follow Us:</span>
            <LuInstagram size={18} className="cursor-pointer hover:text-gray-200 transition" />
            <LuYoutube size={18} className="cursor-pointer hover:text-gray-200 transition" />
            <LuFacebook size={18} className="cursor-pointer hover:text-gray-200 transition" />
            <LuTwitter size={18} className="cursor-pointer hover:text-gray-200 transition" />
          </div>
        </div>
      </div>

      <div className="h-[76px] flex items-center">
        <div className="w-[1440px] container mx-auto flex items-center justify-evenly px-4">
          <div className="text-3xl font-bold text-[#343a40]">
            Bookstar
          </div>

          <ul className="flex items-center gap-6 text-base font-medium text-gray-700">
            <li className="cursor-pointer hover:text-blue-500 transition duration-150">Home</li>
            <li className="group relative cursor-pointer hover:text-blue-500 transition duration-150 flex items-center">
              Shop <LuChevronDown className="ml-1 text-sm group-hover:text-blue-500 transition duration-150" />
            </li>
            <li className="cursor-pointer hover:text-blue-500 transition duration-150">About</li>
            <li className="cursor-pointer hover:text-blue-500 transition duration-150">Blog</li>
            <li className="cursor-pointer hover:text-blue-500 transition duration-150">Contact</li>
            <li className="cursor-pointer hover:text-blue-500 transition duration-150">Pages</li>
          </ul>

          <div className="flex items-center gap-4 text-xl text-gray-700">
            <div className="flex items-center gap-1 cursor-pointer text-blue-500 hover:text-blue-600 transition duration-150 text-base font-medium">
              <LuUser className="text-xl" />
              <span>Login / Register</span>
            </div>
            <LuSearch className="cursor-pointer hover:text-blue-500 transition duration-150" />
            <div className="relative cursor-pointer hover:text-blue-500 transition duration-150">
              <LuShoppingCart />
              <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center p-2 leading-none">0</span>
            </div>
            <div className="relative cursor-pointer hover:text-blue-500 transition duration-150">
              <LuHeart />
              <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center p-2 leading-none">1</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
