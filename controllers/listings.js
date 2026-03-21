const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

// FIXED: safe Mapbox initialization
let geocoder;

if (process.env.MAP_TOKEN) {
  geocoder = mbxGeocoding({ accessToken: process.env.MAP_TOKEN });
}


// INDEX (Search + Category)
module.exports.index = async (req, res) => {

  const { category, search } = req.query;

  let filter = {};

  if (category) {
    filter.category = category;
  }

  if (search && search.trim() !== "") {

    const regex = new RegExp(search, "i");

    filter.$or = [
      { title: regex },
      { location: regex },
      { country: regex }
    ];

  }

  const allListings = await Listing.find(filter);

  res.render("listings/index.ejs", { allListings });

};


// BUDGET PLANNER
module.exports.budgetPlanner = async (req, res) => {

  let { budget, days } = req.query;

  budget = Number(budget);
  days = Number(days);

  const pricePerNight = budget / days;

  const allListings = await Listing.find({
    price: { $lte: pricePerNight }
  });

  res.render("listings/index.ejs", { allListings });

};


// SHOW
module.exports.ShowListing = async (req, res) => {

  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author" }
    })
    .populate("owner");

  res.render("listings/show.ejs", {
    listing,
    MAP_TOKEN: process.env.MAP_TOKEN
  });

};


// NEW
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};


// CREATE
module.exports.createListing = async (req, res) => {

  let geometry = null;

  // FIXED: safe geocoding
  if (geocoder) {
    const response = await geocoder.forwardGeocode({
      query: req.body.listing.location,
      limit: 1
    }).send();

    geometry = response.body.features[0].geometry;
  }

  const newListing = new Listing(req.body.listing);

  // save coordinates only if available
  if (geometry) {
    newListing.geometry = geometry;
  }

  // save image from cloudinary
  newListing.image = {
    url: req.file.path,
    filename: req.file.filename
  };

  // save owner
  newListing.owner = req.user._id;

  await newListing.save();

  req.flash("success", "New Listing Created!");

  res.redirect("/listings");

};


// EDIT FORM
module.exports.renderEditForm = async (req, res) => {

  const { id } = req.params;

  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }

  // create preview image
  let originalImageUrl = listing.image.url;

  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

  res.render("listings/edit.ejs", { listing, originalImageUrl });

};


// UPDATE
module.exports.updateListing = async (req, res) => {

  const { id } = req.params;

  const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  if (req.file) {

    listing.image = {
      url: req.file.path,
      filename: req.file.filename
    };

    await listing.save();
  }

  req.flash("success", "Listing Updated!");

  res.redirect(`/listings/${id}`);

};


// DELETE
module.exports.destroyListing = async (req, res) => {

  const { id } = req.params;

  await Listing.findByIdAndDelete(id);

  req.flash("success", "Listing Deleted!");

  res.redirect("/listings");

};