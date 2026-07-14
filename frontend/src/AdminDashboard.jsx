import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from './api';

export default function AdminDashboard() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [borrowRecords, setBorrowRecords] = useState([]);
  const [activeTab, setActiveTab] = useState('books');
  
  // Form Processing States
  const [newCategory, setNewCategory] = useState('');
  const [bookForm, setBookForm] = useState({ 
    title: '', 
    author: '', 
    isbn: '', 
    quantity: 1, 
    shelf_number: '', 
    category_id: '' 
  });
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const catRes = await API.get('/categories/');
      setCategories(catRes.data);
      
      const bookRes = await API.get('/books/');
      setBooks(bookRes.data);
      
      const borrowRes = await API.get('/borrow/all-records');
      setBorrowRecords(borrowRes.data);
    } catch (err) {
      console.error("Error loading sync channels:", err);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await API.post('/categories/', { name: newCategory });
      alert('Category added successfully!');
      setNewCategory('');
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to add category');
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await API.post('/books/', {
        ...bookForm,
        quantity: parseInt(bookForm.quantity),
        category_id: parseInt(bookForm.category_id)
      });
      alert('Book cataloged successfully!');
      setBookForm({ title: '', author: '', isbn: '', quantity: 1, shelf_number: '', category_id: '' });
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to register book row element');
    }
  };

  const handleApprove = async (id) => {
    try {
      await API.patch(`/borrow/${id}/approve`);
      alert('Borrow request approved!');
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Approval configuration error');
    }
  };

  const handleReturn = async (id) => {
    try {
      await API.patch(`/borrow/${id}/return`);
      alert('Book check-in complete!');
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Processing return validation error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex font-sans w-full text-slate-800">
      {/* Left Sidebar Menu */}
      <div className="w-64 bg-slate-900 text-slate-100 flex flex-col justify-between shadow-xl shrink-0">
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-wider text-indigo-400">ADMIN CONTROL</h1>
          <p className="text-xs text-slate-400 mt-1 mb-6">Library Central Engine</p>
          
          <nav className="space-y-2 flex flex-col">
            <button 
              onClick={() => setActiveTab('books')}
              className={`w-full text-left px-4 py-2.5 rounded-xl font-medium text-sm transition block ${activeTab === 'books' ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              Inventory Management
            </button>
            <button 
              onClick={() => setActiveTab('categories')}
              className={`w-full text-left px-4 py-2.5 rounded-xl font-medium text-sm transition block ${activeTab === 'categories' ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              Genre Categories
            </button>
            <button 
              onClick={() => setActiveTab('loans')}
              className={`w-full text-left px-4 py-2.5 rounded-xl font-medium text-sm transition block ${activeTab === 'loans' ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-800 text-slate-300'}`}
            >
              Active Circulation Logs
            </button>
          </nav>
        </div>
        
        <div className="p-6">
          <button onClick={handleLogout} className="w-full py-2.5 bg-slate-800 hover:bg-rose-900 text-slate-200 hover:text-white rounded-xl text-sm font-medium transition cursor-pointer">
            Disconnect System
          </button>
        </div>
      </div>

      {/* Main Workspace Frame Panel */}
      <div className="flex-1 p-10 overflow-y-auto min-w-0">
        {activeTab === 'books' && (
          <div className="space-y-8">
            {/* Cataloging Submission Row Elements */}
            <form onSubmit={handleAddBook} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-4xl grid grid-cols-3 gap-4">
              <h3 className="col-span-3 text-lg font-bold text-slate-800 border-b pb-2 mb-2">Catalog New Book Entry</h3>
              
              <input type="text" placeholder="Book Title" value={bookForm.title} onChange={e => setBookForm({...bookForm, title: e.target.value})} className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full" required />
              
              <input type="text" placeholder="Author Name" value={bookForm.author} onChange={e => setBookForm({...bookForm, author: e.target.value})} className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full" required />
              
              <input type="text" placeholder="ISBN Code" value={bookForm.isbn} onChange={e => setBookForm({...bookForm, isbn: e.target.value})} className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full" required />
              
              <input type="number" placeholder="Total Stock Count" value={bookForm.quantity} onChange={e => setBookForm({...bookForm, quantity: e.target.value})} className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full" min="1" required />
              
              <input type="text" placeholder="Shelf Number Loc" value={bookForm.shelf_number} onChange={e => setBookForm({...bookForm, shelf_number: e.target.value})} className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full" />
              
              {/* Dropdown element containing explicit structural safety fallbacks */}
              <select 
                value={bookForm.category_id} 
                onChange={e => setBookForm({...bookForm, category_id: e.target.value})} 
                className="px-4 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full text-slate-700" 
                required
              >
                <option value="">Choose Assigned Genre</option>
                <option value="1">General Fiction</option>
                <option value="2">Computer Science</option>
                <option value="3">Mathematics</option>
                <option value="4">Physics</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              
              <button type="submit" className="col-span-3 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition shadow-md cursor-pointer text-center">
                Inject into Active Database Inventory
              </button>
            </form>

            {/* Inventory Asset Listing Data Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden max-w-4xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-xs uppercase tracking-wider">
                    <th className="p-4">Title</th>
                    <th className="p-4">Author</th>
                    <th className="p-4">ISBN</th>
                    <th className="p-4">Shelf No</th>
                    <th className="p-4">In Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {books.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50/80">
                      <td className="p-4 font-medium text-slate-900">{b.title}</td>
                      <td className="p-4">{b.author}</td>
                      <td className="p-4 font-mono text-xs">{b.isbn}</td>
                      <td className="p-4">{b.shelf_number || 'N/A'}</td>
                      <td className="p-4 font-semibold">{b.available_quantity} / {b.quantity} Remaining</td>
                    </tr>
                  ))}
                  {books.length === 0 && (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-slate-400 font-medium">No book assets cataloged in the asset index.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="max-w-md space-y-6">
            <form onSubmit={handleAddCategory} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Add Global Classification</h3>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="e.g. Computer Science" 
                  value={newCategory} 
                  onChange={e => setNewCategory(e.target.value)} 
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" 
                  required 
                />
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition shadow-sm cursor-pointer whitespace-nowrap">
                  Add Genre
                </button>
              </div>
            </form>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
              <h4 className="font-semibold text-slate-600 text-xs uppercase tracking-wider mb-3">Active Registered Classifications</h4>
              <ul className="divide-y divide-slate-100 text-sm text-slate-700">
                <li className="py-2.5 font-medium text-slate-400 italic">General Fiction (Default Fallback)</li>
                <li className="py-2.5 font-medium text-slate-400 italic">Computer Science (Default Fallback)</li>
                {categories.map(c => (
                  <li key={c.id} className="py-2.5 font-medium text-slate-800">{c.name}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'loans' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden max-w-6xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-xs uppercase tracking-wider">
                  <th className="p-4">Record ID</th>
                  <th className="p-4">Student ID</th>
                  <th className="p-4">Book ID</th>
                  <th className="p-4">Due Date</th>
                  <th className="p-4">Fines Accum</th>
                  <th className="p-4">Current Status</th>
                  <th className="p-4 text-center">Circulation Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {borrowRecords.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50/80">
                    <td className="p-4 font-mono text-xs">#{r.id}</td>
                    <td className="p-4 font-medium">User Ref: #{r.student_id}</td>
                    <td className="p-4">Book Item: #{r.book_id}</td>
                    <td className="p-4 text-slate-500">{r.due_date}</td>
                    <td className="p-4 font-semibold text-rose-600">${r.fine ? r.fine.toFixed(2) : "0.00"}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide inline-block ${r.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : r.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="p-4 text-center space-x-2 whitespace-nowrap">
                      {r.status === 'pending' && <button onClick={() => handleApprove(r.id)} className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg shadow-sm cursor-pointer transition">Confirm Handout</button>}
                      {r.status === 'approved' && <button onClick={() => handleReturn(r.id)} className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg shadow-sm cursor-pointer transition">Collect Return</button>}
                      {r.status === 'returned' && <span className="text-xs text-slate-400 font-medium">Transaction Complete</span>}
                    </td>
                  </tr>
                ))}
                {borrowRecords.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-400 font-medium">No active system resource checkout records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}