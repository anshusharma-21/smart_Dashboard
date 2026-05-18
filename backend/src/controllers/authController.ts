import { Request, Response } from 'express';
// @ts-ignore
import Datastore from 'nedb-aster';
import path from 'path';


const dbUsers = new Datastore({ filename: path.join(__dirname, '../../../data/users.db'), autoload: true });

export const loginUser = (req: Request, res: Response) => {
  const { email, password } = req.body;

  dbUsers.findOne({ email }, (err: any, user: any) => {
    if (err) return res.status(500).json({ message: "Auth error" });

    if (user) {
      if (user.password === password) {
        return res.status(200).json({ message: "Login successful" });
      } else {
        return res.status(401).json({ message: "Invalid password" });
      }
    } else {
      const newUser = { email, password };
      dbUsers.insert(newUser, (insertErr: any, doc: any) => {
        if (insertErr) return res.status(500).json({ message: "Error creating user" });
        return res.status(200).json({ message: "Account created and logged in!" });
      });
    }
  });
};