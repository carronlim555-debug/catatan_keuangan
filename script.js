const KEY = "finansi_transactions_v1";
let transactions = JSON.parse(localStorage.getItem(KEY) || "[]");
let activeFilter = "all";
const rows = document.getElementById("transactionRows");
const empty = document.getElementById("empty");
const modal = document.getElementById("modal");
const form = document.getElementById("transactionForm");
const search = document.getElementById("search");

function save(){ localStorage.setItem(KEY, JSON.stringify(transactions)); }
function rupiah(value){ return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value); }
function dateText(value){ return new Date(value+"T00:00:00").toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}); }
function safe(value){ return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function updateSummary(){
  const income = transactions.filter(t=>t.type==="income").reduce((sum,t)=>sum+t.amount,0);
  const expense = transactions.filter(t=>t.type==="expense").reduce((sum,t)=>sum+t.amount,0);
  document.getElementById("income").textContent = rupiah(income);
  document.getElementById("expense").textContent = rupiah(expense);
  document.getElementById("balance").textContent = rupiah(income-expense);
}
function render(){
  updateSummary();
  const query=search.value.trim().toLowerCase();
  const filtered=transactions.filter(t=>{
    const matchType=activeFilter==="all" || t.type===activeFilter;
    const matchSearch=(t.name+" "+t.category).toLowerCase().includes(query);
    return matchType&&matchSearch;
  }).sort((a,b)=>b.date.localeCompare(a.date));
  rows.innerHTML=filtered.map(t=>`<tr>
    <td><div class="transaction-name"><span class="transaction-icon ${t.type}">${t.type==="income"?"↙":"↗"}</span>${safe(t.name)}</div></td>
    <td><span class="kind">${safe(t.category)}</span></td>
    <td>${dateText(t.date)}</td>
    <td class="${t.type==="income"?"positive":"negative"}">${t.type==="income"?"+":"−"} ${rupiah(t.amount)}</td>
    <td><button class="delete" data-delete="${t.id}" title="Hapus transaksi">×</button></td>
  </tr>`).join("");
  empty.classList.toggle("hidden",filtered.length>0);
  document.querySelector(".table-wrap").classList.toggle("hidden",filtered.length===0);
  document.getElementById("count").textContent=filtered.length+" transaksi";
}
function openModal(){modal.classList.remove("hidden");}
function closeModal(){modal.classList.add("hidden");form.reset();document.getElementById("date").value=new Date().toISOString().slice(0,10);}
function addTransaction(event){
  event.preventDefault();
  const amount=Number(document.getElementById("amount").value);
  if(!Number.isFinite(amount)||amount<=0){alert("Nominal harus lebih dari 0.");return;}
  transactions.push({
    id:Date.now().toString(),
    type:document.querySelector('input[name="type"]:checked').value,
    name:document.getElementById("name").value.trim(),
    category:document.getElementById("category").value,
    date:document.getElementById("date").value,
    amount
  });
  save();render();closeModal();
}
document.getElementById("openForm").addEventListener("click",openModal);
document.getElementById("emptyAdd").addEventListener("click",openModal);
document.getElementById("close").addEventListener("click",closeModal);
document.getElementById("cancel").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
form.addEventListener("submit",addTransaction);
search.addEventListener("input",render);
document.querySelectorAll("[data-filter]").forEach(button=>button.addEventListener("click",()=>{
  activeFilter=button.dataset.filter;
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===button));
  render();
}));
rows.addEventListener("click",e=>{
  const button=e.target.closest("[data-delete]");
  if(!button)return;
  transactions=transactions.filter(t=>t.id!==button.dataset.delete);
  save();render();
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
document.getElementById("today").textContent=new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
document.getElementById("date").value=new Date().toISOString().slice(0,10);
render();
