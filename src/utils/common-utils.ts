import { SHA256 } from "crypto-js";
import axios from "axios";

namespace CommonUtils {
  export const formatValue = (num: number | string): string => {
    const decimalPlaces: number = 4;
    const numValue: number = typeof num === "string" ? parseFloat(num) : num;
    const formattedNum: string = numValue.toFixed(decimalPlaces);
    return formattedNum.replace(/.?0+$/, "");
  };

  export const generateHashPass = (password: string) => {
    return JSON.stringify(SHA256(password).words);
  };

  export const objectToParams = (obj: { [key: string]: any }) => {
    let str = "";
    for (const key in obj) {
      if (obj[key] !== undefined && obj[key] !== null) {
        if (str !== "") {
          str += "&";
        }
        str += key + "=" + encodeURIComponent(obj[key]);
      }
    }
    return str;
  };

  export const getOrdinal = (number: number) => {
    if (number === 0) {
      return "0th"; // Handle 0 separately
    }
    const lastDigit = number % 10;
    const lastTwoDigits = number % 100;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 13) {
      return number + "th"; // Special case for 11th, 12th, and 13th
    }

    switch (lastDigit) {
      case 1:
        return number + "st";
      case 2:
        return number + "nd";
      case 3:
        return number + "rd";
      default:
        return number + "th";
    }
  };
  export const axiosRequests = async (
    endpoint: string,
    method:string,
    data?: any,
    params?: object,
    header?: any
  ) => {
    try {
      const config = {
          method: method,
          url: `${endpoint}`,
          headers: {
              "Content-Type": "application/json",
              "Accept": "application/json",
              ...header
          }
      };

      if(params){
        (config as any).params = params
      }

      if(['POST', 'PUT'].includes(method)){
        (config as any).data = data
      }

      const response = await axios(config);

      return response;

    } catch (error) {
        console.error("Error making POST request:", error);
        throw error;
    } 
  }

}

export default CommonUtils;
