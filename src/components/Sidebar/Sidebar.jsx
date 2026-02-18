import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../../assets/assets";

const Sidebar = ({ sidebarVisible }) => {
    return (
        <div
            className={`border-end bg-white ${sidebarVisible ? "" : "d-none"
                }`}
            id="sidebar-wrapper"
        >
            <div className="sidebar-heading border-bottom bg-light d-flex align-items-center gap-2">
                <img src={assets.NeoCare} alt="Logo" height={50} width={50} />
                <h5 className="mb-0 fw-bold">NeoCare</h5>
            </div>


            <div className="list-group list-group-flush">
                <Link
                    className="list-group-item list-group-item-action list-group-item-light p-3"
                    to="/add">
                    <i className='bi bi-plus-circle me-2'></i>
                    Add Medicine
                </Link>

                <Link
                    className="list-group-item list-group-item-action list-group-item-light p-3"
                    to="/list"
                >
                    <i className='bi bi-list-ul me-2'></i>
                    List Medicine
                </Link>

                <Link
                    className="list-group-item list-group-item-action list-group-item-light p-3"
                    to="/orders"
                >
                    <i className='bi bi-cart me-2'></i>
                    Orders
                </Link>
            </div>
        </div>
    );
};

export default Sidebar;
