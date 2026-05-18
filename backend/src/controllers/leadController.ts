import { Request, Response } from 'express';
// @ts-ignore
import Datastore from 'nedb-aster';
import path from 'path';

const dbLeads = new Datastore({ filename: path.join(__dirname, '../../../data/leads.db'), autoload: true });

export const getLeads = (req: Request, res: Response) => {
  dbLeads.find({}, (err: any, docs: any) => {
    if (err) return res.status(500).json({ message: "Error fetching leads" });
    const sortedDocs = docs.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    res.status(200).json(sortedDocs);
  });
};

export const createLead = (req: Request, res: Response) => {
  const { name, email, status, source } = req.body;
  const newLead = {
    name,
    email,
    status: status || 'New',
    source,
    createdAt: new Date().toISOString().slice(0, 10)
  };

  dbLeads.insert(newLead, (err: any, doc: any) => {
    if (err) return res.status(400).json({ message: "Error saving lead" });
    res.status(201).json(doc);
  });
};