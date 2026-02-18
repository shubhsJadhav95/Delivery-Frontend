import axios from "axios";
import { toast } from "react-toastify";

const API_URL = 'http://localhost:8081/api/pharmacy';


export const ListMedicine = async() => {
 try {
      const response = await axios.get(
        "http://localhost:8081/api/pharmacy/read-medicine"
      );

      return response.data;

    } catch (error) {
      console.error(error);
      toast.error("Server error while fetching Medicines.",error);
      throw error;
    }
  
} 

export const removeMedicine = async(medicineId)=>{
 try {
   const response = await axios.delete("http://localhost:8081/api/pharmacy/delete-medicine/"+medicineId);
    return response.status === 204;
 } catch (error) {
  console.log('error while deleting the medicines',error);
  throw error;
 }
}

export const addMedicine = async (medicineData, image) => {

  const formData = new FormData();
  formData.append('medicine', JSON.stringify(medicineData));
  formData.append('file', image);

  return await axios.post(
    `${API_URL}/add-medicine`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" }
    }
  );
};
