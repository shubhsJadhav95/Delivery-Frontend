import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./ListMedicine.css";
import { ListMedicine as fetchMedicines, removeMedicine as deleteMedicine } from "../../services/medicineService";

const ListMedicine = () => {
  const [list, setList] = useState([]);

  useEffect(() => {
    fetchList();
  }, []);

  const fetchList = async () => {
    try {
      const data = await fetchMedicines();
      setList(data);
    } catch (error) {
      toast.error("Error while reading the medicines");
      console.error(error);
    }
  };

  const handleRemoveMedicine = async (medicineId) => {
    try {
      const success = await deleteMedicine(medicineId);

      if (success) {
        toast.success("Medicine removed successfully");
        fetchList();
      } else {
        toast.error("Error occurred while removing the medicine");
      }
    } catch (error) {
      toast.error("Error occurred while removing the medicine");
      console.error(error);
    }
  };

  return (
    <div className="py-5 row justify-content-center">
      <div className="col-11 card">
        <table className="table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {list.map((item) => (
              <tr key={item.id}>
                <td>
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    height={48}
                    width={48}
                  />
                </td>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>&#8377;{item.price}</td>
                <td>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleRemoveMedicine(item.id)}
                  >
                    Remove
                  </button>
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
};

export default ListMedicine;
