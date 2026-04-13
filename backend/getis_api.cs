// GETIS_API.cs
// Conceptual C# Web API skeleton for the Global Explorer Tourism Information System
// This file is illustrative — it is not a runnable project by itself, but provides controllers,
// models, and logic that can be used to implement a real Web API in ASP.NET Core.

using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.AspNetCore.Mvc;

namespace GETIS.Api
{
    // Simple domain models
    public class Booking
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public DateTime TravelDate { get; set; }
        public string PackageId { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class Package
    {
        public string Id { get; set; }
        public string Title { get; set; }
        public decimal Price { get; set; }
        public string DestinationId { get; set; }
    }

    // In-memory repository (for demo / testing)
    public static class InMemoryStore
    {
        public static List<Booking> Bookings { get; } = new List<Booking>();
        public static List<Package> Packages { get; } = new List<Package>
        {
            new Package { Id = "pkg1", Title = "Adventure Explorer", Price = 899, DestinationId = "dest1" },
            new Package { Id = "pkg2", Title = "Luxury Escape", Price = 1999, DestinationId = "dest2" },
            new Package { Id = "pkg3", Title = "Beach Relax", Price = 749, DestinationId = "dest3" }
        };
    }

    [ApiController]
    [Route("api/[controller]")]
    public class BookingsController : ControllerBase
    {
        // POST api/bookings
        [HttpPost]
        public ActionResult<Booking> Create([FromBody] Booking incoming)
        {
            // Basic validation
            if (incoming == null || string.IsNullOrWhiteSpace(incoming.Name) || string.IsNullOrWhiteSpace(incoming.Email))
                return BadRequest("Invalid payload.");

            // assign id and timestamps
            incoming.Id = $"BK-{Guid.NewGuid().ToString().Substring(0,8).ToUpper()}";
            incoming.CreatedAt = DateTime.UtcNow;

            // In a real app, save to database
            InMemoryStore.Bookings.Add(incoming);

            return CreatedAtAction(nameof(GetById), new { id = incoming.Id }, incoming);
        }

        // GET api/bookings/{id}
        [HttpGet("{id}")]
        public ActionResult<Booking> GetById(string id)
        {
            var b = InMemoryStore.Bookings.FirstOrDefault(x => x.Id == id);
            if (b == null) return NotFound();
            return Ok(b);
        }

        // GET api/bookings
        [HttpGet]
        public ActionResult<IEnumerable<Booking>> GetAll()
        {
            return Ok(InMemoryStore.Bookings);
        }

        // Reporting example: GET api/bookings/report/bookings-by-month
        [HttpGet("report/bookings-by-month")]
        public ActionResult<object> BookingsByMonth()
        {
            var grouped = InMemoryStore.Bookings
                .GroupBy(b => new { Year = b.TravelDate.Year, Month = b.TravelDate.Month })
                .Select(g => new { Year = g.Key.Year, Month = g.Key.Month, Count = g.Count() })
                .OrderBy(x => x.Year).ThenBy(x => x.Month)
                .ToList();
            return Ok(grouped);
        }
    }
}
