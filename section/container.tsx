import { 
    ChevronRight
} from "lucide-react";

export default function Navigation() {
  return (
    <div className="w-full h-[92px] bg-white flex items-center justify-center">
         <div className="container mx-auto justify-evenly px-19"> 
              <span className="text-lg font-semibold text-gray-700 py-[24px]">Home</span>
                <ChevronRight size={20} className="inline mx-2 text-gray-400"/>
                <span className="text-lg text-gray-400">Shop</span>
            </div>
        </div>
  );
}