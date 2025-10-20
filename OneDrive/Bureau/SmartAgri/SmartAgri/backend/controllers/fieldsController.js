const Field = require('../models/Field');

exports.getFields = async (req, res) => {
  const fields = await Field.find({ user: req.user._id });
  res.json(fields);
};

exports.createField = async (req, res) => {
  const { name, crop, location } = req.body;
  const field = await Field.create({ user: req.user._id, name, crop, location });
  res.status(201).json(field);
};

exports.updateField = async (req, res) => {
  const field = await Field.findById(req.params.id);
  if (!field) return res.status(404).json({ message: 'Champ non trouvé' });
  if (!field.user.equals(req.user._id)) return res.status(403).json({ message: 'Non autorisé' });

  field.name = req.body.name || field.name;
  field.crop = req.body.crop || field.crop;
  field.location = req.body.location || field.location;

  await field.save();
  res.json(field);
};

exports.deleteField = async (req, res) => {
  const field = await Field.findById(req.params.id);
  if (!field) return res.status(404).json({ message: 'Champ non trouvé' });
  if (!field.user.equals(req.user._id)) return res.status(403).json({ message: 'Non autorisé' });

  await field.deleteOne();
  res.json({ message: 'Champ supprimé' });
};
