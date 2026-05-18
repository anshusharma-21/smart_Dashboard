export const exportLeadsToCSV = (leads: any[]): void => {
  if (!leads || leads.length === 0) {
    alert("No data available to export!");
    return;
  }

  const headers = ["ID", "Name", "Email", "Status", "Source", "Created At"];
  
  const rows = leads.map(lead => [
    lead._id || '',
    lead.name || '',
    lead.email || '',
    lead.status || '',
    lead.source || '',
    lead.createdAt || ''
  ]);

  const csvContent = "data:application/csv;charset=utf-8,\uFEFF" 
    + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", `Data_Pipeline_Leads.csv`);
  document.body.appendChild(link);
  
  link.click();
  document.body.removeChild(link);
};