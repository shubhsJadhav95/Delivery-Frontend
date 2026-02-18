import React, { useState } from 'react';
import { addMedicine } from '../../services/medicineService';
import { assets } from '../../assets/assets';
import { toast } from 'react-toastify';

const AddMedicine = () => {

  const [image, setImage] = useState(null);

  const [data, setData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Capsules'
  });

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setData(prev => ({ ...prev, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    if (!image) {
      toast.error('Please select an image');
      return;
    }

    if (!data.price || data.price <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    try {
      await addMedicine(data, image);
      toast.success('Medicine added successfully');

      // Reset form
      setData({
        name: '',
        description: '',
        price: '',
        category: 'Capsules'
      });
      setImage(null);

    } catch (error) {
      console.error(error);
      toast.error('Error adding medicine');
    }
  };

  return (
    <div className="container mt-2">
      <div className="row">
        <div className="card col-md-4">
          <div className="card-body">
            <h2 className="mb-4">Add Medicine</h2>

            <form onSubmit={onSubmitHandler}>

              <div className="mb-3">
                <label htmlFor="image" className="form-label">
                  <img
                    src={image ? URL.createObjectURL(image) : assets.image}
                    alt="medicine"
                    width={112}
                    style={{ cursor: "pointer" }}
                  />
                </label>

                <input
                  type="file"
                  id="image"
                  accept="image/*"
                  hidden
                  onChange={(e) => setImage(e.target.files[0])}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  placeholder="Dolo 650"
                  className="form-control"
                  name="name"
                  required
                  value={data.name}
                  onChange={onChangeHandler}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  placeholder="Write description here"
                  rows="5"
                  name="description"
                  required
                  value={data.description}
                  onChange={onChangeHandler}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Category</label>
                <select
                  name="category"
                  className="form-control"
                  value={data.category}
                  onChange={onChangeHandler}
                >
                  <option value="Capsules">Capsules</option>
                  <option value="Tablets">Tablets</option>
                  <option value="Syrups">Syrups</option>
                  <option value="Injection">Injection</option>
                  <option value="Creams">Creams</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Price (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  name="price"
                  required
                  min="1"
                  placeholder='200'
                  value={data.price}
                  onChange={onChangeHandler}
                />
              </div>

              <button type="submit" className="btn btn-primary w-100">
                Save
              </button>

            </form>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AddMedicine;
