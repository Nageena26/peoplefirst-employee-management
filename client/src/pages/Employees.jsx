
import {useEffect,useMemo,useState} from 'react';
import {Plus,Search,SlidersHorizontal,Users,Pencil,Trash2,Mail,Phone,ChevronDown} from 'lucide-react';
import api,{errorMessage} from '../api';
import EmployeeModal from '../components/EmployeeModal';
import {Status} from './Dashboard';

const initials=n=>n?.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();

export default function Employees(){
  const [items,setItems]=useState([]),
  [query,setQuery]=useState(''),
  [status,setStatus]=useState('All statuses'),
  [dept,setDept]=useState('All departments'),
  [modal,setModal]=useState(null),
  [busy,setBusy]=useState(false),
  [error,setError]=useState(''),
  [notice,setNotice]=useState('');

  const load=async()=>{
    try{
      const {data}=await api.get('/employees');
      setItems(data.employees);
      setError('');
    }catch(e){
      setError(errorMessage(e));
    }
  };

  useEffect(()=>{
    load();
  },[]);

  const depts=useMemo(
    ()=>['All departments',...new Set(items.map(x=>x.department).filter(Boolean))],
    [items]
  );

  const filtered=items.filter(x=>
    [x.name,x.employeeCode]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase())&&
    (status==='All statuses'||x.status===status)&&
    (dept==='All departments'||x.department===dept)
  );

  const save=async v=>{
    setBusy(true);
    try{
      if(modal?._id)await api.patch(`/employees/${modal._id}`,v);
      else await api.post('/employees',v);

      setModal(null);
      setNotice(modal?._id?'Employee details updated.':'Employee account created.');
      await load();
    }catch(e){
      throw errorMessage(e);
    }finally{
      setBusy(false);
    }
  };

  const remove=async p=>{
    if(!window.confirm(`Delete ${p.name}'s employee account? They will no longer be able to sign in.`))return;
    try{
      await api.delete(`/employees/${p._id}`);
      setNotice('Employee account deleted.');
      await load();
    }catch(e){
      setError(errorMessage(e));
    }
  };

  return <>
    <div className="heading">
      <div>
        <small>PEOPLE DIRECTORY</small>
        <h1>Employees</h1>
        <p>Manage your people, their roles and their details.</p>
      </div>
      <button className="btn primary" onClick={()=>setModal({})}>
        <Plus/> Add employee
      </button>
    </div>

    {error&&<div className="error">{error}</div>}
    {notice&&
      <div className="success">
        {notice}
        <button onClick={()=>setNotice('')}>Dismiss</button>
      </div>
    }

    <section className="panel directory">
      <div className="toolbar">
        <div className="search">
          <Search/>
          <input
            value={query}
            onChange={e=>setQuery(e.target.value)}
            placeholder="Search by Name or Employee Id"
          />
        </div>

        <label className="filter">
          <SlidersHorizontal/>
          <select value={status} onChange={e=>setStatus(e.target.value)}>
            <option>All statuses</option>
            <option>Active</option>
            <option>On Leave</option>
            <option>Inactive</option>
          </select>
          <ChevronDown/>
        </label>

        <label className="filter">
          <select value={dept} onChange={e=>setDept(e.target.value)}>
            {depts.map(x=><option key={x}>{x}</option>)}
          </select>
          <ChevronDown/>
        </label>
      </div>

      <div className="table-caption">
        <span><b>{filtered.length}</b> {filtered.length===1?'employee':'employees'} found</span>
        <span>Team directory</span>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>EMPLOYEE</th>
              <th>EMPLOYEE ID</th>
              <th>DEPARTMENT</th>
              <th>STATUS</th>
              <th>CONTACT</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p=>
              <tr key={p._id}>
                <td>
                  <div className="table-person">
                    <span className="avatar">{initials(p.name)}</span>
                    <span>
                      <b>{p.name}</b>
                      <small>{p.jobTitle}</small>
                    </span>
                  </div>
                </td>
                <td>{p.employeeCode||'—'}</td>
                <td>{p.department}</td>
                <td><Status value={p.status}/></td>
                <td>
                  <div className="contact">
                    <span><Mail/>{p.email}</span>
                    {p.phone&&<span><Phone/>{p.phone}</span>}
                  </div>
                </td>
                <td>
                  <div className="actions">
                    <button className="icon-btn" title="Edit" onClick={()=>setModal(p)}>
                      <Pencil/>
                    </button>
                    <button className="icon-btn danger" title="Delete" onClick={()=>remove(p)}>
                      <Trash2/>
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {!filtered.length&&
          <div className="empty">
            <Users/>
            <b>{items.length?'No matching employees':'No employees yet'}</b>
            <small>
              {items.length?'Try changing your search or filters.':'Add your first employee to start building your team.'}
            </small>
            {!items.length&&
              <button className="btn primary" onClick={()=>setModal({})}>
                <Plus/> Add employee
              </button>
            }
          </div>
        }
      </div>
    </section>

    {modal&&
      <EmployeeModal
        employee={modal._id?modal:null}
        onClose={()=>setModal(null)}
        onSave={save}
        busy={busy}
      />
    }
  </>;
}
