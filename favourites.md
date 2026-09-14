//List User's Favorited Properties
{{apiUrl}}/user/favorites
success:
{
  "success": true,
  "message": "Favorite properties retrieved successfully",
  "data": {
    "properties": [],
    "pagination": {
      "current_page": 1,
      "per_page": 20,
      "total_records": 0,
      "total_pages": 1,
      "has_next": false,
      "has_prev": false
    }
  }
}

//Check If a Property Is Favorited
{{apiUrl}}/properties/:id/favorite
sucess:
{
  "success": true,
  "message": "Favorite status retrieved",
  "data": {
    "property_id": "81ccbb42-3789-4617-bdb1-d0be28ab6cf1",
    "is_favorited": false
  }
}

//Favorite a Property Listing
{{apiUrl}}/properties/:id/favorite {POST}

ERROR: 
{
  "success": false,
  "error": "Property not found"
}

sucess:
{
  "success": true,
  "message": "Property added to favorites",
  "data": {
    "is_favorited": true,
    "property_id": "81ccbb42-3789-4617-bdb1-d0be28ab6cf1"
  }
}

//Unfavorite a Property Listing
{{apiUrl}}/properties/:ID/favorite {DELETE}
{
  "success": true,
  "message": "Property removed from favorites",
  "data": {
    "is_favorited": false,
    "property_id": "81ccbb42-3789-4617-bdb1-d0be28ab6cf1"
  }
}