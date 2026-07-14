import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from './api';

export default function StudentDashboard() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [myRecords, setMyRecords] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudentData();
  }, [selectedCategory, searchQuery]);

  const fetchStudentData = async () => {
    try {
      const catRes = await API.get('/categories/');
      setCategories(catRes.data);
      const bookRes = await API.get('/books/', {
        params: {
          category_id: selectedCategory || undefined,
          search: searchQuery || undefined
        }
      });
      setBooks(bookRes.data);
      const recordRes = await API.get('/borrow/my-records');
      setMyRecords(recordRes.data);
    } catch (err) {
      console.error("Error updating portal catalog parameters:", err);
    }
  };

  const handleBorrowRequest = async (bookId) => {
    try {
      await API.post('/borrow/request', { book_id: bookId });
      alert('Borrow request submitted! Pending administrator verification.');
      fetchStudentData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Borrow eligibility limit reached.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <span className="h-9 w-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">L</span>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Student Library Terminal</h1>
        </div>
        <button onClick={handleLogout} className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 rounded-xl transition">Disconnect</button>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-3 gap-8">
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex gap-4">
            <input type="text" placeholder="Search by title or author name..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm" />
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white">
              <option value="">All Academic Disciplines</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {books.map(b => (
              <div key={b.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-slate-800 text-lg line-clamp-1">{b.title}</h4>
                    <span className={`px-2 py-0.5 rounded-md font-mono text-xs ${b.available_quantity > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{b.available_quantity > 0 ? `Available (${b.available_quantity})` : 'Out of Stock'}</span>
                  </div>
                  <p className="text-sm text-slate-500 mb-1">Author: <span className="font-medium text-slate-700">{b.author}</span></p>
                  <p className="text-xs text-slate-400 font-mono">ISBN: {b.isbn}</p>
                  {b.shelf_number && <p className="text-xs text-indigo-600 font-medium mt-2 bg-indigo-50 inline-block px-2 py-0.5 rounded-md">Location: Shelf {b.shelf_number}</p>}
                </div>
                <button onClick={() => handleBorrowRequest(b.id)} disabled={b.available_quantity <= 0} className={`w-full mt-5 py-2.5 font-semibold text-sm rounded-xl transition ${b.available_quantity > 0 ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}>Borrow Volume</button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
          <h3 className="font-bold text-slate-800 text-lg mb-4 tracking-tight">My Active Loans</h3>
          <div className="space-y-3">
            {myRecords.map(r => (
              <div key={r.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-sm">
                <div>
                  <p className="font-bold text-slate-800">Loan Record #{r.id}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Due Date: {r.due_date}</p>
                  {r.fine > 0 && <p className="text-xs text-rose-600 font-bold mt-1">Fine Accrued: ${r.fine.toFixed(2)}</p>}
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${r.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : r.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-600'}`}>{r.status}</span>
              </div>
            ))}
            {myRecords.length === 0 && <p className="text-center text-slate-400 text-sm py-4">No active volume checkout loans pending.</p>}
          </div>
        </div>
      </main>
    </div>
  );
}